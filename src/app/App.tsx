import { AlpineScreen } from './AlpineScreen.tsx'
import { SurfaceScreen } from './SurfaceScreen.tsx'
import { History } from '../ui/History.tsx'
import { SolarAtlas } from '../ui/SolarAtlas.tsx'
import { useCallback, useEffect, useReducer, useState } from 'react'
import { APP_CONFIG, DEFAULT_SETTINGS } from '../config/index.ts'
import { BenchScreen } from './BenchScreen.tsx'
import { CommandsWindow } from '../ui/CommandsWindow.tsx'
import { Logo } from '../ui/Logo.tsx'
import { Welcome } from '../ui/Welcome.tsx'
import { SettingsWindow } from '../ui/SettingsWindow.tsx'
import { LibraryScreen } from './LibraryScreen.tsx'
import { CreateScreen } from './CreateScreen.tsx'
import { IntroBackground } from './IntroBackground.tsx'
import { INITIAL_LOADING, loadingReducer } from './loading.ts'
import { LoadingBar } from './LoadingBar.tsx'
import { UniverseRoute } from './UniverseRoute.tsx'
import { navigate, useRoute } from './useRoute.ts'
import { useSavedSettings } from './useSavedSettings.ts'
import { useWelcome } from './useWelcome.ts'

function App() {
  const [loading, update] = useReducer(loadingReducer, INITIAL_LOADING)
  const { route, hash } = useRoute()
  // La fenêtre se ferme d'elle-même si l'on change d'écran avec Précédent.
  const [settingsHash, setSettingsHash] = useState<string | null>(null)
  const settingsOpen = settingsHash === hash
  const openSettings = () => setSettingsHash(hash)
  const [helpHash, setHelpHash] = useState<string | null>(null)
  const helpOpen = helpHash === hash
  const openHelp = () => setHelpHash(hash)
  const hasView = route.screen === 'universe' || route.screen === 'bench'

  useEffect(() => {
    if (!hasView) return
    const onKey = (event: KeyboardEvent) => {
      // Ni dans un champ de saisie, ni par-dessus une autre fenêtre.
      if (event.key !== '?' || document.querySelector('dialog[open]')) return
      if (event.target instanceof HTMLInputElement) return
      setHelpHash(hash)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hasView, hash])
  const settings = useSavedSettings()
  const welcome = useWelcome()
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
      {settings.ready &&
        route.screen !== 'history' &&
        route.screen !== 'alpine' &&
        route.screen !== 'surface' &&
        route.screen !== 'solar' &&
        route.screen !== 'universe' &&
        route.screen !== 'bench' && (
          <IntroBackground onUpdate={update} onUnavailable={onUnavailable} />
        )}
      {helpOpen && <CommandsWindow onClose={() => setHelpHash(null)} />}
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
          fadeInterface={settings.fadeInterface}
          onFadeInterfaceChange={(fadeInterface) => settings.change({ fadeInterface })}
          onReset={() => settings.change(DEFAULT_SETTINGS)}
          onClose={() => setSettingsHash(null)}
        />
      )}
      {route.screen === 'bench' && settings.ready && (
        <BenchScreen onBack={() => navigate({ screen: 'start' })} onOpenHelp={openHelp} />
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
          onOpenHelp={openHelp}
          onBack={() => navigate({ screen: 'library' })}
        />
      )}
      {route.screen === 'history' && <History />}
      {route.screen === 'alpine' && <AlpineScreen />}
      {route.screen === 'surface' && <SurfaceScreen />}
      {route.screen === 'solar' && (
        <SolarAtlas onBack={() => navigate({ screen: 'start' })} />
      )}
      {route.screen === 'start' && (
        <main className="start">
          <h1 className="wordmark">
            <Logo />
            {APP_CONFIG.name}
          </h1>
          <p>Explorer le Système solaire ou créer un univers.</p>
          <div className="actions">
            <button type="button" onClick={() => navigate({ screen: 'solar' })}>
              Notre Univers
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => navigate({ screen: 'surface' })}
            >
              Explorer le sol
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => navigate({ screen: 'create' })}
            >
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
          {welcome.open && <Welcome onClose={welcome.close} />}
          {welcome.open === false && (
            <button type="button" className="secondary" onClick={welcome.show}>
              Revoir la présentation
            </button>
          )}
          {!sceneryUnavailable && <LoadingBar state={loading} />}
          <p className="muted">Version {APP_CONFIG.version}</p>
        </main>
      )}
    </>
  )
}

export default App
