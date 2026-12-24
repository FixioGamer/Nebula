import { describe, expect, it } from 'vitest'
import { createMemoryBackend, createSaveStorage } from '../persistence/index.ts'
import { loadQuality, saveQuality } from './settingsPersistence.ts'

describe('réglages enregistrés', () => {
  it('relit la qualité choisie, sinon celle par défaut', async () => {
    const storage = createSaveStorage(createMemoryBackend(), () => 1)
    expect(await loadQuality(storage)).toBe('high')
    await saveQuality(storage, 'ultra')
    expect(await loadQuality(storage)).toBe('ultra')
  })
})
