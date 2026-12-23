import { Component, type ReactNode } from 'react'

interface Props {
  readonly children: ReactNode
}

interface State {
  readonly failed: boolean
}

/** Remplace un écran blanc par un message si l'affichage plante. */
export class ErrorBoundary extends Component<Props, State> {
  override state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  override render() {
    if (!this.state.failed) return this.props.children
    return (
      <main role="alert">
        <h1>Une erreur est survenue</h1>
        <p>Le détail figure dans la console du navigateur (touche F12).</p>
        <button type="button" onClick={() => window.location.reload()}>
          Recharger
        </button>
      </main>
    )
  }
}
