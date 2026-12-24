import { useState } from 'react'
import type { UniverseDefinition } from '../simulation/index.ts'

export type LibraryState =
  | { readonly status: 'loading' }
  | { readonly status: 'failed' }
  | {
      readonly status: 'ready'
      readonly universes: readonly (UniverseDefinition & { readonly id: string })[]
      readonly unreadable: number
    }

interface Props {
  readonly state: LibraryState
  readonly onDelete: (id: string) => void
  readonly onRetry: () => void
  readonly onBack: () => void
  readonly onCreate: () => void
  readonly onOpen: (universe: UniverseDefinition) => void
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' })

export function UniverseLibrary({
  state,
  onDelete,
  onRetry,
  onBack,
  onCreate,
  onOpen,
}: Props) {
  const [confirming, setConfirming] = useState<string | null>(null)

  return (
    <main className="start">
      <h1>Bibliothèque d’univers</h1>

      {state.status === 'loading' && <p>Lecture des sauvegardes…</p>}

      {state.status === 'failed' && (
        <>
          <p role="alert">
            Les sauvegardes du navigateur sont inaccessibles. Vérifiez que la navigation
            privée est désactivée, puis réessayez.
          </p>
          <button type="button" onClick={onRetry}>
            Réessayer
          </button>
        </>
      )}

      {state.status === 'ready' && (
        <>
          {state.universes.length === 0 && (
            <p>Aucun univers enregistré. Créez le premier.</p>
          )}
          <ul className="universes">
            {state.universes.map((universe) => (
              <li key={universe.id}>
                <div>
                  <strong>{universe.name}</strong>
                  <p className="muted">
                    Graine {universe.seed}, créé le{' '}
                    {dateFormat.format(universe.createdAt)}
                  </p>
                </div>
                {confirming === universe.id ? (
                  <div className="actions">
                    <button
                      type="button"
                      className="danger"
                      onClick={() => {
                        setConfirming(null)
                        onDelete(universe.id)
                      }}
                    >
                      Confirmer la suppression
                    </button>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => setConfirming(null)}
                    >
                      Annuler
                    </button>
                  </div>
                ) : (
                  <div className="actions">
                    <button
                      type="button"
                      aria-label={`Ouvrir ${universe.name}`}
                      onClick={() => onOpen(universe)}
                    >
                      Ouvrir
                    </button>
                    <button
                      type="button"
                      className="secondary"
                      aria-label={`Supprimer ${universe.name}`}
                      onClick={() => setConfirming(universe.id)}
                    >
                      Supprimer
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {state.unreadable > 0 && (
            <p role="status">
              Sauvegardes illisibles conservées sans modification : {state.unreadable}.
            </p>
          )}
        </>
      )}

      <div className="actions">
        <button type="button" onClick={onCreate}>
          Créer un univers
        </button>
        <button type="button" className="secondary" onClick={onBack}>
          Retour à l’accueil
        </button>
      </div>
    </main>
  )
}
