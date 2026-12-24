import { useState, type ReactNode } from 'react'
import type { UniverseDefinition } from '../simulation/index.ts'
import { Inspector, type Inspection } from './Inspector.tsx'

interface Props {
  readonly universe: UniverseDefinition
  readonly frameRate: number | null
  readonly inspection: Inspection
  readonly onOpenSettings: () => void
  readonly onBack: () => void
  /** Contrôles affichés en bas, même quand les informations sont masquées. */
  readonly children?: ReactNode
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'long',
  timeStyle: 'short',
})

/** Informations affichées par-dessus la vue. Uniquement des données réelles. */
export function Hud({
  universe,
  frameRate,
  inspection,
  onOpenSettings,
  onBack,
  children,
}: Props) {
  const [visible, setVisible] = useState(true)
  const [inspecting, setInspecting] = useState(false)

  return (
    <main className="hud">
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
        <button type="button" className="secondary" onClick={onOpenSettings}>
          Paramètres
        </button>
        <button type="button" className="secondary" onClick={() => setVisible(!visible)}>
          {visible ? 'Masquer les informations' : 'Afficher les informations'}
        </button>
      </div>

      {inspecting && (
        <Inspector inspection={inspection} onClose={() => setInspecting(false)} />
      )}

      <div className="hud-bottom">
        {visible && (
          <section className="readout" aria-label="Informations">
            <h1>{universe.name}</h1>
            <dl>
              <dt>Graine</dt>
              <dd>{universe.seed}</dd>
              <dt>Créé le</dt>
              <dd>{dateFormat.format(universe.createdAt)}</dd>
              <dt>Images par seconde</dt>
              <dd>{frameRate ?? 'mesure en cours'}</dd>
            </dl>
            <p className="muted">
              Cet univers n’est pas encore généré : la galaxie affichée est un décor.
            </p>
          </section>
        )}
        {children}
      </div>
    </main>
  )
}
