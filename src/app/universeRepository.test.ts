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
})
