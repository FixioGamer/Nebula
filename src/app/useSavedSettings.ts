import { useCallback, useEffect, useState } from 'react'
import type { QualityLevel } from '../config/index.ts'
import { settingsStore, useSettings } from '../state/index.ts'
import { logging } from './logging.ts'
import { storage } from './storage.ts'
import { loadQuality, saveQuality } from './settingsPersistence.ts'

const log = logging.logger('settings')

export function useSavedSettings() {
  const quality = useSettings((state) => state.quality)
  const [ready, setReady] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    loadQuality(storage)
      .then((saved) => settingsStore.getState().setQuality(saved))
      .catch((error: unknown) => log.warn('Réglages illisibles', error))
      .finally(() => setReady(true))
  }, [])

  const setQuality = useCallback((next: QualityLevel) => {
    settingsStore.getState().setQuality(next)
    saveQuality(storage, next).then(
      () => setSaveFailed(false),
      (error: unknown) => {
        log.error('Réglages non enregistrés', error)
        setSaveFailed(true)
      },
    )
  }, [])

  return { quality, ready, saveFailed, setQuality }
}
