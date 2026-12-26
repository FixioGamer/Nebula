import { describe, expect, it } from 'vitest'
import { createMemoryBackend, createSaveStorage } from '../persistence/index.ts'
import { loadWelcomeSeen, saveWelcomeSeen } from './visitPersistence.ts'

describe('première visite', () => {
  it('n’est plus une première visite après fermeture de la présentation', async () => {
    const storage = createSaveStorage(createMemoryBackend(), () => 1)
    expect(await loadWelcomeSeen(storage)).toBe(false)
    await saveWelcomeSeen(storage)
    expect(await loadWelcomeSeen(storage)).toBe(true)
  })
})
