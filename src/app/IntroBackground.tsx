import { Component, lazy, Suspense, type ReactNode } from 'react'
import { useSettings } from '../state/index.ts'

const IntroGalaxy = lazy(() => import('../rendering/intro/IntroGalaxy.tsx'))

/** Sans WebGL, le décor disparaît et le reste de l'écran demeure. */
class OptionalScenery extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override render() {
    return this.state.failed ? null : this.props.children
  }
}

export function IntroBackground() {
  const quality = useSettings((state) => state.quality)
  return (
    <div className="scenery" aria-hidden="true">
      <OptionalScenery>
        <Suspense fallback={null}>
          <IntroGalaxy quality={quality} />
        </Suspense>
      </OptionalScenery>
    </div>
  )
}
