import { useCallback, useEffect, useReducer, useState } from 'react'
import { APP_CONFIG, DEFAULT_SETTINGS } from '../config/index.ts'
import { BenchScreen } from './BenchScreen.tsx'
import { Logo } from '../ui/Logo.tsx'
import { SettingsWindow } from '../ui/SettingsWindow.tsx'
import { LibraryScreen } from './LibraryScreen.tsx'
import { CreateScreen } from './CreateScreen.tsx'
import { IntroBackground } from './IntroBackground.tsx'
import { INITIAL_LOADING, loadingReducer } from './loading.ts'
import { LoadingBar } from './LoadingBar.tsx'
import { UniverseRoute } from './UniverseRoute.tsx'
import { navigate, useRoute } from './useRoute.ts'
import { useSavedSettings } from './useSavedSettings.ts'

function App() {
  const [loading, update] = useReducer(loadingReducer, INITIAL_LOADING)
  const { route, hash } = useRoute()
  // La fenêtre se ferme d'elle-même si l'on change d'écran avec Précédent.
  const [settingsHash, setSettingsHash] = useState<string | null>(null)
  const settingsOpen = settingsHash === hash
  const openSettings = () => setSettingsHash(hash)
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
      {settings.ready && route.screen !== 'universe' && route.screen !== 'bench' && (
        <IntroBackground onUpdate={update} onUnavailable={onUnavailable} />
      )}
      {settingsOpen && (
        <SettingsWindow
          quality={settings.quality}
          version={APP_CONFIG.version}
          saveFailed={settings.saveFailed}
          onQualityChange={(quality) => settings.change({ quality })}
          sensitivity={settings.sensitivity}
          onSensitivityChange={(sensitivity) => settings.change({ sensitivity })}
          fieldOfView={settings.fieldOfView}
          onFieldOfViewChange={(fieldOfView) => settings.change({ fieldOfView })}
          onReset={() => settings.change(DEFAULT_SETTINGS)}
          onClose={() => setSettingsHash(null)}
        />
      )}
      {route.screen === 'bench' && settings.ready && (
        <BenchScreen onBack={() => navigate({ screen: 'start' })} />
      )}
      {route.screen === 'library' && (
        <LibraryScreen
          onBack={() => navigate({ screen: 'start' })}
          onCreate={() => navigate({ screen: 'create' })}
          onOpen={(id) => navigate({ screen: 'universe', id })}
        />
      )}
      {route.screen === 'create' && (
        <CreateScreen
          // Précédent ne doit pas rouvrir le formulaire déjà envoyé.
          onCreated={() => navigate({ screen: 'library' }, { replace: true })}
          onCancel={() => navigate({ screen: 'library' })}
        />
      )}
      {route.screen === 'universe' && (
        <UniverseRoute
          key={route.id}
          id={route.id}
          onOpenSettings={openSettings}
          onBack={() => navigate({ screen: 'library' })}
        />
      )}
      {route.screen === 'start' && (
        <main className="start">
          <h1 className="wordmark">
            <Logo />
            {APP_CONFIG.name}
          </h1>
          <p>Générateur d’univers et exploration planétaire.</p>
          <div className="actions">
            <button type="button" onClick={() => navigate({ screen: 'create' })}>
              Créer un univers
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => navigate({ screen: 'library' })}
            >
              Bibliothèque d’univers
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => navigate({ screen: 'bench' })}
            >
              Banc d’essai graphique
            </button>
            <button type="button" className="secondary" onClick={openSettings}>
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
