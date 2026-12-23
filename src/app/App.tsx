import { APP_CONFIG } from '../config/index.ts'
import { Logo } from '../ui/Logo.tsx'
import { IntroBackground } from './IntroBackground.tsx'

function App() {
  return (
    <>
      <IntroBackground />
      <main className="start">
        <h1 className="wordmark">
          <Logo />
          {APP_CONFIG.name}
        </h1>
        <p>Générateur d’univers et exploration planétaire.</p>
        <p className="muted">Version {APP_CONFIG.version}</p>
      </main>
    </>
  )
}

export default App
