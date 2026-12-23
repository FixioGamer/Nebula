import { APP_CONFIG } from '../config/index.ts'
import { Logo } from '../ui/Logo.tsx'

function App() {
  return (
    <main>
      <h1 className="wordmark">
        <Logo />
        {APP_CONFIG.name}
      </h1>
      <p>Générateur d’univers et exploration planétaire.</p>
      <p className="muted">
        Version {APP_CONFIG.version}. Aucune fonctionnalité de simulation pour le moment.
      </p>
    </main>
  )
}

export default App
