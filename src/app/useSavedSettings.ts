import { useCallback, useEffect, useState } from 'react'
import type { QualityLevel } from '../config/index.ts'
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
      .then((saved) => {
        settingsStore.getState().setQuality(saved.quality)
        settingsStore.getState().setSensitivity(saved.sensitivity)
        settingsStore.getState().setFieldOfView(saved.fieldOfView)
      })
      .catch((error: unknown) => log.warn('Réglages illisibles', error))
      .finally(() => setReady(true))
  }, [])

  const save = useCallback(() => {
    const { quality, sensitivity, fieldOfView } = settingsStore.getState()
    saveSettings(storage, { quality, sensitivity, fieldOfView }).then(
      () => setSaveFailed(false),
      (error: unknown) => {
        log.error('Réglages non enregistrés', error)
        setSaveFailed(true)
      },
    )
  }, [])

  const setQuality = useCallback(
    (next: QualityLevel) => {
      settingsStore.getState().setQuality(next)
      save()
    },
    [save],
  )

  const setSensitivity = useCallback(
    (next: number) => {
      settingsStore.getState().setSensitivity(next)
      save()
    },
    [save],
  )

  const setFieldOfView = useCallback(
    (next: number) => {
      settingsStore.getState().setFieldOfView(next)
      save()
    },
    [save],
  )

  return {
    quality,
    sensitivity,
    fieldOfView,
    ready,
    saveFailed,
    setQuality,
    setSensitivity,
    setFieldOfView,
  }
}
