import { APP_CONFIG } from '../config/index.ts'

function App() {
  return (
    <main>
      <h1>{APP_CONFIG.name}</h1>
      <p>
        Socle technique initialisé. Aucune fonctionnalité de simulation pour le moment.
      </p>
      <p>Version {APP_CONFIG.version}</p>
    </main>
  )
}

export default App
