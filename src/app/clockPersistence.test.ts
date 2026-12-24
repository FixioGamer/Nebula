import { describe, expect, it } from 'vitest'
import { createMemoryBackend, createSaveStorage } from '../persistence/index.ts'
import { INITIAL_CLOCK } from '../simulation/index.ts'
import { clockId, loadClock, saveClock } from './clockPersistence.ts'
import { createUniverseRepository } from './universeRepository.ts'

describe('horloge enregistrée', () => {
  const setup = () => createSaveStorage(createMemoryBackend(), () => 1)

  it('est relue pour son univers et supprimée avec lui', async () => {
    const storage = setup()
    const clock = { ...INITIAL_CLOCK, years: 7, paused: true }
    await saveClock(storage, 'universe:a', clock)
    expect(await loadClock(storage, 'universe:a')).toEqual(clock)
    expect(await loadClock(storage, 'universe:b')).toEqual(INITIAL_CLOCK)
    await createUniverseRepository(storage).remove('universe:a')
    expect(await storage.load(clockId('universe:a'))).toBeNull()
  })

  it('signale une donnée illisible', async () => {
    const storage = setup()
    await storage.save(clockId('universe:a'), { years: -1 })
    await expect(loadClock(storage, 'universe:a')).rejects.toThrow()
  })
})
