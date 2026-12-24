import { useState, type FormEvent } from 'react'
import {
  NAME_MAX_LENGTH,
  SEED_MAX_LENGTH,
  type UniverseErrors,
  type UniverseInput,
} from '../simulation/index.ts'

export interface SubmitResult {
  readonly errors?: UniverseErrors
  /** L'enregistrement a échoué. */
  readonly failed?: boolean
}

interface Props {
  readonly randomSeed: () => string
  readonly onSubmit: (input: UniverseInput) => Promise<SubmitResult>
  readonly onCancel: () => void
}

export function CreateUniverse({ randomSeed, onSubmit, onCancel }: Props) {
  const [name, setName] = useState('')
  const [seed, setSeed] = useState(randomSeed)
  const [result, setResult] = useState<SubmitResult>({})
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setResult(await onSubmit({ name, seed }))
    setSaving(false)
  }

  const { errors = {}, failed } = result

  return (
    <main className="start">
      <h1>Créer un univers</h1>
      <form noValidate onSubmit={(event) => void submit(event)}>
        <label htmlFor="name">Nom</label>
        <input
          id="name"
          value={name}
          maxLength={NAME_MAX_LENGTH}
          autoFocus
          autoComplete="off"
          aria-invalid={errors.name !== undefined}
          aria-describedby="name-help"
          onChange={(event) => {
            setName(event.target.value)
            setResult({}) // L'ancienne erreur ne vaut plus.
          }}
        />
        <p id="name-help" className={errors.name ? 'error' : 'muted'}>
          {errors.name ?? `${NAME_MAX_LENGTH} caractères au maximum.`}
        </p>

        <label htmlFor="seed">Graine</label>
        <input
          id="seed"
          value={seed}
          maxLength={SEED_MAX_LENGTH}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={errors.seed !== undefined}
          aria-describedby="seed-help"
          onChange={(event) => {
            setSeed(event.target.value)
            setResult({})
          }}
        />
        <p id="seed-help" className={errors.seed ? 'error' : 'muted'}>
          {errors.seed ?? 'Une même graine redonnera le même univers.'}
        </p>
        <button type="button" className="secondary" onClick={() => setSeed(randomSeed())}>
          Tirer une autre graine
        </button>

        {failed && (
          <p role="alert" className="error">
            L’univers n’a pas été enregistré. Vérifiez que la navigation privée est
            désactivée, puis réessayez.
          </p>
        )}

        <div className="actions">
          <button type="submit" disabled={saving}>
            Créer l’univers
          </button>
          <button type="button" className="secondary" onClick={onCancel}>
            Annuler
          </button>
        </div>
      </form>
    </main>
  )
}
