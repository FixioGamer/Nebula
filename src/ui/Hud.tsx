import { useState, type ReactNode } from 'react'
import type { UniverseDefinition } from '../simulation/index.ts'
import { Inspector, type Inspection } from './Inspector.tsx'
import { useQuiet } from './useQuiet.ts'

interface Props {
  readonly universe: UniverseDefinition
  readonly textureWidth?: number
  readonly frameRate: number | null
  readonly sceneStatus: 'loading' | 'ready' | 'unavailable'
  readonly inspection: Inspection
  readonly onOpenSettings: () => void
  readonly onOpenHelp: () => void
  readonly onBack: () => void
  readonly onRecenter: () => void
  readonly flying: boolean
  readonly onToggleFlight: () => void
  readonly altitude?: number | null
  readonly giant?: boolean
  readonly onFlyover?: () => void
  readonly onWorlds?: () => void
  readonly location?: string
  readonly onMoon?: () => void
  readonly onHorizon?: () => void
  readonly onApproach: () => void
  /** Contrôles affichés en bas, même quand les informations sont masquées. */
  readonly children?: ReactNode
  /** L'interface s'estompe quand on ne bouge plus. */
  readonly fades?: boolean
  /** Fiche de l'objet sélectionné. */
  readonly selection?: ReactNode
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'long',
  timeStyle: 'short',
})

const SCENE_NOTES = {
  loading: 'Préparation de la scène 3D…',
  ready: 'Aperçu orbital · Planète issue de la graine. Évolution cosmique à venir.',
  unavailable: 'La 3D est indisponible sur ce navigateur.',
}

/** Informations affichées par-dessus la vue. Uniquement des données réelles. */
export function Hud({
  universe,
  frameRate,
  textureWidth,
  sceneStatus,
  inspection,
  onOpenSettings,
  onOpenHelp,
  onBack,
  onRecenter,
  flying,
  onToggleFlight,
  onApproach,
  altitude,
  giant,
  onFlyover,
  onWorlds,
  location,
  onMoon,
  onHorizon,
  children,
  selection,
  fades = false,
}: Props) {
  const [visible, setVisible] = useState(true)
  const [inspecting, setInspecting] = useState(false)
  // Sans scène à regarder, il n'y a rien à découvrir derrière l'interface.
  const quiet = useQuiet(fades && sceneStatus === 'ready')

  return (
    <main className={quiet ? 'hud quiet' : 'hud'}>
      <div className="actions">
        <button type="button" className="secondary" onClick={onBack}>
          Retour à la bibliothèque
        </button>
        <button
          type="button"
          className="secondary"
          aria-expanded={inspecting}
          onClick={() => setInspecting(!inspecting)}
        >
          Inspecter
        </button>
        {onWorlds && (
          <button type="button" className="secondary" onClick={onWorlds}>
            Mondes
          </button>
        )}
        {sceneStatus === 'ready' && (
          <button
            type="button"
            className="secondary"
            onClick={(event) => {
              // Le focus quitte le bouton : Espace doit servir au vol.
              event.currentTarget.blur()
              onToggleFlight()
            }}
          >
            {flying ? 'Revenir en orbite' : 'Vol libre'}
          </button>
        )}
        {sceneStatus === 'ready' && (
          <button type="button" className="secondary" onClick={onApproach}>
            Approcher l’objet
          </button>
        )}
        {sceneStatus === 'ready' && onFlyover && (
          <button
            type="button"
            className="secondary"
            onClick={(event) => {
              event.currentTarget.blur()
              onFlyover()
            }}
          >
            {giant ? 'Survoler les nuages' : 'Survoler la surface'}
          </button>
        )}
        {sceneStatus === 'ready' && onMoon && (
          <button
            type="button"
            className="secondary"
            onClick={(event) => {
              event.currentTarget.blur()
              onMoon()
            }}
          >
            Voir la lune
          </button>
        )}
        {sceneStatus === 'ready' && onHorizon && (
          <button
            type="button"
            className="secondary"
            onClick={(event) => {
              event.currentTarget.blur()
              onHorizon()
            }}
          >
            Voir le crépuscule
          </button>
        )}
        {sceneStatus === 'ready' && (
          <button type="button" className="secondary" onClick={onRecenter}>
            Recentrer la vue
          </button>
        )}
        <button type="button" className="secondary" onClick={onOpenSettings}>
          Paramètres
        </button>
        <button type="button" className="secondary" onClick={onOpenHelp}>
          Commandes
        </button>
        <button type="button" className="secondary" onClick={() => setVisible(!visible)}>
          {visible ? 'Masquer les informations' : 'Afficher les informations'}
        </button>
      </div>

      {inspecting && (
        <Inspector inspection={inspection} onClose={() => setInspecting(false)} />
      )}

      {selection}

      <div className="hud-bottom">
        {visible && (
          <section className="readout" aria-label="Informations">
            <h1>{universe.name}</h1>
            <dl>
              <dt>Graine</dt>
              <dd>{universe.seed}</dd>
              {location && (
                <>
                  <dt>Destination</dt>
                  <dd>{location}</dd>
                </>
              )}
              <dt>Créé le</dt>
              <dd>{dateFormat.format(universe.createdAt)}</dd>
              {textureWidth && sceneStatus === 'ready' ? (
                <>
                  <dt>Carte planétaire</dt>
                  <dd>
                    {textureWidth} × {textureWidth / 2} px
                  </dd>
                </>
              ) : null}
              {sceneStatus === 'ready' && altitude != null && (
                <>
                  <dt>{giant ? 'Au-dessus des nuages' : 'Altitude de référence'}</dt>
                  <dd>
                    {(altitude / 1000).toLocaleString('fr-FR', {
                      maximumFractionDigits: 2,
                    })}{' '}
                    km
                  </dd>
                </>
              )}
              <dt>Images par seconde</dt>
              <dd>{sceneStatus === 'ready' ? (frameRate ?? '—') : '—'}</dd>
            </dl>
            <p className="muted">{SCENE_NOTES[sceneStatus]}</p>
            {sceneStatus === 'ready' && flying && (
              <p className="muted">
                {
                  'Vol : ZQSD ou flèches pour avancer, Espace et C pour monter ou descendre, Maj pour accélérer, glisser pour regarder.'
                }
              </p>
            )}
          </section>
        )}
        {children}
      </div>
    </main>
  )
}
