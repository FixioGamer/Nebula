import { Component, type ReactNode } from 'react'

interface Props {
  readonly children: ReactNode
  readonly onFailure: () => void
}

/** Si la 3D plante, elle disparaît et le reste de l'écran demeure. */
export class OptionalScenery extends Component<Props, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override componentDidCatch() {
    this.props.onFailure()
  }

  override render() {
    return this.state.failed ? null : this.props.children
  }
}
