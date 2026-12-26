import { useState, type SubmitEvent } from 'react'
import {
  NAME_MAX_LENGTH,
  renameUniverse,
  type UniverseDefinition,
} from '../simulation/index.ts'
import { searchUniverses } from './searchUniverses.ts'
import { SeedEmblem } from './SeedEmblem.tsx'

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
  readonly onRename: (id: string, name: string) => void
  readonly onRetry: () => void
  readonly onBack: () => void
  readonly onCreate: () => void
  readonly onOpen: (id: string) => void
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' })

function RenameForm({
  universe,
  onSubmit,
  onCancel,
}: {
  readonly universe: UniverseDefinition
  readonly onSubmit: (name: string) => void
  readonly onCancel: () => void
}) {
  const [name, setName] = useState(universe.name)
  const [error, setError] = useState<string | null>(null)

  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    const result = renameUniverse(universe, name)
    if (result.ok) onSubmit(result.universe.name)
    else setError(result.error)
  }

  return (
    <form
      className="rename"
      onSubmit={submit}
      onKeyDown={(event) => event.key === 'Escape' && onCancel()}
    >
      <label htmlFor="rename">Nouveau nom</label>
      <input
        id="rename"
        autoFocus
        value={name}
        maxLength={NAME_MAX_LENGTH}
        aria-invalid={error !== null}
        onChange={(event) => setName(event.target.value)}
      />
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="submit">Enregistrer le nom</button>
        <button type="button" className="secondary" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  )
}

export function UniverseLibrary({
  state,
  onDelete,
  onRename,
  onRetry,
  onBack,
  onCreate,
  onOpen,
}: Props) {
  const [confirming, setConfirming] = useState<string | null>(null)
  const [renaming, setRenaming] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const found = state.status === 'ready' ? searchUniverses(state.universes, query) : []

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
          {state.universes.length > 0 && (
            <div className="search">
              <label htmlFor="search">Rechercher un nom ou une graine</label>
              <input
                id="search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <p role="status" className="muted">
                {found.length} sur {state.universes.length} univers. Les vignettes sont
                des motifs tirés de la graine, pas des images du contenu.
              </p>
            </div>
          )}
          <ul className="universes">
            {found.map((universe) => (
              <li key={universe.id}>
                <SeedEmblem seed={universe.seed} />
                <div className="universe-name">
                  <strong>{universe.name}</strong>
                  <p className="muted">
                    Graine {universe.seed}, créé le{' '}
                    {dateFormat.format(universe.createdAt)}
                  </p>
                </div>
                {renaming === universe.id ? (
                  <RenameForm
                    universe={universe}
                    onCancel={() => setRenaming(null)}
                    onSubmit={(name) => {
                      setRenaming(null)
                      onRename(universe.id, name)
                    }}
                  />
                ) : confirming === universe.id ? (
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
                      onClick={() => onOpen(universe.id)}
                    >
                      Ouvrir
                    </button>
                    <button
                      type="button"
                      className="secondary"
                      aria-label={`Renommer ${universe.name}`}
                      onClick={() => {
                        setConfirming(null)
                        setRenaming(universe.id)
                      }}
                    >
                      Renommer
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
