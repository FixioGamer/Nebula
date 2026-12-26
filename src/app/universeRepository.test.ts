import { describe, expect, it } from 'vitest'
import { createMemoryBackend, createSaveStorage } from '../persistence/index.ts'
import { createUniverseRepository } from './universeRepository.ts'

describe('dépôt des univers', () => {
  it('ne liste que les univers, compte les illisibles et supprime', async () => {
    let time = 0
    const storage = createSaveStorage(createMemoryBackend(), () => ++time)
    await storage.save('universe:a', { name: 'A', seed: 's', createdAt: 1 })
    await storage.save('universe:casse', { name: 'B' })
    await storage.save('reglages', {})
    const repository = createUniverseRepository(storage)

    const list = await repository.list()
    expect(list.universes.map((u) => u.id)).toEqual(['universe:a'])
    expect(list.unreadable).toBe(1)

    await repository.remove('universe:a')
    expect((await repository.list()).universes).toEqual([])
  })

  it('renomme sans changer l’identifiant ni la graine', async () => {
    const storage = createSaveStorage(createMemoryBackend(), () => 1)
    const repository = createUniverseRepository(storage)
    await repository.add('x', { name: 'A', seed: 's', createdAt: 1 })
    await repository.rename('universe:x', 'B')
    expect((await repository.list()).universes).toEqual([
      { id: 'universe:x', name: 'B', seed: 's', createdAt: 1 },
    ])
    await expect(repository.rename('universe:x', ' ')).rejects.toThrow(RangeError)
    await expect(repository.rename('universe:absent', 'C')).rejects.toThrow()
  })

  it('relit un univers ajouté', async () => {
    const storage = createSaveStorage(createMemoryBackend(), () => 1)
    const repository = createUniverseRepository(storage)
    await repository.add('x', { name: 'A', seed: 's', createdAt: 1 })
    expect((await repository.list()).universes).toEqual([
      { id: 'universe:x', name: 'A', seed: 's', createdAt: 1 },
    ])
  })
})
