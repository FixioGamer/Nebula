import { useCallback, useEffect, useReducer, useState } from 'react'
import { APP_CONFIG } from '../config/index.ts'
import { Logo } from '../ui/Logo.tsx'
import { LibraryScreen } from './LibraryScreen.tsx'
import { IntroBackground } from './IntroBackground.tsx'
import { INITIAL_LOADING, loadingReducer } from './loading.ts'
import { LoadingBar } from './LoadingBar.tsx'

function App() {
  const [loading, update] = useReducer(loadingReducer, INITIAL_LOADING)
  const [screen, setScreen] = useState<'start' | 'library'>('start')
  const [sceneryUnavailable, setSceneryUnavailable] = useState(false)
  const onUnavailable = useCallback(() => setSceneryUnavailable(true), [])

  useEffect(() => {
    // Un échec de police ne bloque pas le démarrage : une police de secours est prévue.
    void Promise.allSettled(
      ['20px Michroma', '16px "IBM Plex Sans"'].map((font) => document.fonts.load(font)),
    ).then(() => update({ stage: 'fonts', fraction: 1 }))
  }, [])

  return (
    <>
      <IntroBackground onUpdate={update} onUnavailable={onUnavailable} />
      {screen === 'library' ? (
        <LibraryScreen onBack={() => setScreen('start')} />
      ) : (
        <main className="start">
          <h1 className="wordmark">
            <Logo />
            {APP_CONFIG.name}
          </h1>
          <p>Générateur d’univers et exploration planétaire.</p>
          <button type="button" onClick={() => setScreen('library')}>
            Bibliothèque d’univers
          </button>
          {!sceneryUnavailable && <LoadingBar state={loading} />}
          <p className="muted">Version {APP_CONFIG.version}</p>
        </main>
      )}
    </>
  )
}

export default App
