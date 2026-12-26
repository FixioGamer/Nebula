import { useCallback, useEffect, useState } from 'react'
import type { UserSettings } from '../config/index.ts'
import { settingsStore, useSettings } from '../state/index.ts'
import { logging } from './logging.ts'
import { storage } from './storage.ts'
import { loadSettings, saveSettings } from './settingsPersistence.ts'

const log = logging.logger('settings')

export function useSavedSettings() {
  const quality = useSettings((state) => state.quality)
  const sensitivity = useSettings((state) => state.sensitivity)
  const fieldOfView = useSettings((state) => state.fieldOfView)
  const [ready, setReady] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    loadSettings(storage)
      .then((saved) => settingsStore.getState().update(saved))
      .catch((error: unknown) => log.warn('Réglages illisibles', error))
      .finally(() => setReady(true))
  }, [])

  const change = useCallback((changes: Partial<UserSettings>) => {
    settingsStore.getState().update(changes)
    const { quality, sensitivity, fieldOfView } = settingsStore.getState()
    saveSettings(storage, { quality, sensitivity, fieldOfView }).then(
      () => setSaveFailed(false),
      (error: unknown) => {
        log.error('Réglages non enregistrés', error)
        setSaveFailed(true)
      },
    )
  }, [])

  return { quality, sensitivity, fieldOfView, ready, saveFailed, change }
}
