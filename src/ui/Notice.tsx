interface Props {
  readonly message: string
  readonly onBack: () => void
}

/** Écran d'attente ou d'impasse, avec toujours une sortie. */
export function Notice({ message, onBack }: Props) {
  return (
    <main className="start">
      <p role="status">{message}</p>
      <button type="button" className="secondary" onClick={onBack}>
        Retour à la bibliothèque
      </button>
    </main>
  )
}
