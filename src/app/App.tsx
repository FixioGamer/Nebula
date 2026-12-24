import { useCallback, useEffect, useReducer, useState } from 'react'
import { APP_CONFIG } from '../config/index.ts'
import type { UniverseDefinition } from '../simulation/index.ts'
import { Logo } from '../ui/Logo.tsx'
import { SettingsWindow } from '../ui/SettingsWindow.tsx'
import { LibraryScreen } from './LibraryScreen.tsx'
import { CreateScreen } from './CreateScreen.tsx'
import { IntroBackground } from './IntroBackground.tsx'
import { INITIAL_LOADING, loadingReducer } from './loading.ts'
import { LoadingBar } from './LoadingBar.tsx'
import { UniverseScreen } from './UniverseScreen.tsx'
import { useSavedSettings } from './useSavedSettings.ts'

function App() {
  const [loading, update] = useReducer(loadingReducer, INITIAL_LOADING)
  const [screen, setScreen] = useState<'start' | 'library' | 'create' | 'universe'>(
    'start',
  )
  const [opened, setOpened] = useState<UniverseDefinition | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const settings = useSavedSettings()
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
      {/* On attend les réglages pour ne pas créer la galaxie deux fois. */}
      {settings.ready && (
        <IntroBackground onUpdate={update} onUnavailable={onUnavailable} />
      )}
      {settingsOpen && (
        <SettingsWindow
          quality={settings.quality}
          version={APP_CONFIG.version}
          saveFailed={settings.saveFailed}
          onQualityChange={settings.setQuality}
          onClose={() => setSettingsOpen(false)}
        />
      )}
      {screen === 'library' && (
        <LibraryScreen
          onBack={() => setScreen('start')}
          onCreate={() => setScreen('create')}
          onOpen={(universe) => {
            setOpened(universe)
            setScreen('universe')
          }}
        />
      )}
      {screen === 'create' && (
        <CreateScreen
          onCreated={() => setScreen('library')}
          onCancel={() => setScreen('library')}
        />
      )}
      {screen === 'universe' && opened && (
        <UniverseScreen
          universe={opened}
          onOpenSettings={() => setSettingsOpen(true)}
          onBack={() => setScreen('library')}
        />
      )}
      {screen === 'start' && (
        <main className="start">
          <h1 className="wordmark">
            <Logo />
            {APP_CONFIG.name}
          </h1>
          <p>Générateur d’univers et exploration planétaire.</p>
          <div className="actions">
            <button type="button" onClick={() => setScreen('create')}>
              Créer un univers
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => setScreen('library')}
            >
              Bibliothèque d’univers
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => setSettingsOpen(true)}
            >
              Paramètres
            </button>
          </div>
          {!sceneryUnavailable && <LoadingBar state={loading} />}
          <p className="muted">Version {APP_CONFIG.version}</p>
        </main>
      )}
    </>
  )
}

export default App
