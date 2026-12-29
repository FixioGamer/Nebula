import { ExportButton } from './ExportButton.tsx'
import type { Anchor } from '../rendering/surface/macro.ts'
import { useEffect, useRef, useState } from 'react'
import type { createSite } from '../rendering/surface/site.ts'
import preview from '../../docs/orbite/aster.jpg'
import { logging } from './logging.ts'
import '../ui/theme/surface.css'

const log = logging.logger('surface')

export function SurfaceScreen() {
  const [attempt, retry] = useState(0)
  return (
    <SurfaceAttempt
      key={attempt}
      light={attempt > 0}
      onRetry={() => retry((a) => a + 1)}
    />
  )
}

function SurfaceAttempt({ light, onRetry }: { light: boolean; onRetry: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const site = useRef<ReturnType<typeof createSite> | null>(null)
  const [failure, setFailure] = useState('')
  const [status, setStatus] = useState('loading')
  const [quality, setQuality] = useState(light ? 0 : 2)
  const [scale, setScale] = useState(0)
  const unit = scale > 160 ? 0.25 : 1
  const [anchor, setAnchor] = useState<Anchor | null>(null)
  const macro = anchor !== null
  const [hide, setHide] = useState(false)
  useEffect(() => {
    let alive = true
    const element = canvas.current
    if (!element) return
    let stage = 'Chargement du moteur'
    function fail(error: unknown) {
      if (!alive) return
      alive = false
      const detail = error instanceof Error ? error.message : String(error)
      log.error(stage, error)
      setFailure(stage + ' — ' + detail)
      setHide(false)
      setStatus('error')
      site.current?.dispose()
      site.current = null
    }
    const lost = () => {
      stage = 'Connexion à la carte graphique perdue'
      fail(new Error('Relance la scène en mode léger.'))
    }
    element.addEventListener('webglcontextlost', lost)
    void import('../rendering/surface/site.ts')
      .then(({ createSite }) => {
        if (!alive) return
        stage = 'Création du contexte WebGL 2'
        const gl =
          (!light && element.getContext('webgl2', { antialias: true, alpha: true })) ||
          element.getContext('webgl2', { antialias: false, alpha: true })
        if (!gl)
          throw new Error(
            'Le navigateur refuse WebGL 2. Vérifie son accélération graphique puis relance-le.',
          )
        stage = 'Construction du terrain'
        site.current = createSite(element, gl, fail, setScale, setAnchor)
        stage = 'Affichage du terrain'
        site.current.quality(light ? 0 : 2)
        setStatus('ready')
      })
      .catch(fail)
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHide(false)
    }
    window.addEventListener('keydown', key)
    return () => {
      alive = false
      element.removeEventListener('webglcontextlost', lost)
      site.current?.dispose()
      site.current = null
      window.removeEventListener('keydown', key)
    }
  }, [light])
  return (
    <main className="surface">
      <canvas ref={canvas} aria-label="Paysage rocheux en trois dimensions" />
      {!hide && (
        <header>
          <a href="#/">← Accueil</a>
          <a href="#/mont-blanc">Mont Blanc</a>
          <h1>
            Aster{' '}
            <small>
              {macro ? ` / X ${anchor.x} · Z ${anchor.z} mm` : ' / Site fictif'}
            </small>
          </h1>
          {macro && scale > 0 && (
            <span
              className="grain-scale"
              title="Échelle approximative au centre de la vue"
            >
              <span style={{ width: unit * scale }} />
              {unit === 1 ? '1' : '0,25'} mm
            </span>
          )}
        </header>
      )}
      {status === 'error' ? (
        <section className="surface-error" role="alert">
          <h2>La scène 3D n’a pas démarré ou a été interrompue.</h2>
          <p>{failure}</p>
          <button onClick={onRetry}>Réessayer en mode léger</button>
          <button onClick={() => window.location.reload()}>Recharger la page</button>
          <p>Aperçu fixe du site en Ultra</p>
          <img src={preview} alt="Aster debout et au ras du sol" />
        </section>
      ) : status === 'loading' ? (
        <p role="status">Préparation du relief…</p>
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
            <button
              onClick={() => {
                setAnchor(null)
                site.current?.pose(false)
              }}
            >
              Debout
            </button>
            <button
              onClick={() => {
                setAnchor(null)
                site.current?.pose(true)
              }}
            >
              Au ras du sol
            </button>
            <button
              aria-pressed={macro}
              onClick={() => {
                site.current?.inspect()
              }}
            >
              Macro sable
            </button>
            {macro && (
              <>
                <button onClick={() => site.current?.leave()}>
                  Retour au point de vue
                </button>
                <ExportButton
                  name="sable"
                  capture={(progress) => site.current?.capture(progress)}
                />
              </>
            )}
            <button onClick={() => setHide(true)}>Masquer</button>
          </div>
          <p>
            {macro
              ? 'Glisser pour déplacer la loupe · Molette pour grossir · Relief simulé'
              : 'ZQSD ou flèches · Glisser pour regarder · Molette pour zoomer · Double-clic sur le sol pour examiner le sable'}
          </p>
        </footer>
      )}
    </main>
  )
}
