import { describe, expect, it } from 'vitest'
import { createMemoryBackend, createSaveStorage } from '../persistence/index.ts'
import { loadSettings, saveSettings } from './settingsPersistence.ts'

describe('réglages enregistrés', () => {
  it('relit la qualité choisie, sinon celle par défaut', async () => {
    const storage = createSaveStorage(createMemoryBackend(), () => 1)
    expect(await loadSettings(storage)).toEqual({
      quality: 'high',
      sensitivity: 1,
      fieldOfView: 40,
      fadeInterface: true,
    })
    await saveSettings(storage, {
      quality: 'ultra',
      sensitivity: 1.5,
      fieldOfView: 55,
      fadeInterface: false,
    })
    expect(await loadSettings(storage)).toEqual({
      quality: 'ultra',
      sensitivity: 1.5,
      fieldOfView: 55,
      fadeInterface: false,
    })
  })
})
