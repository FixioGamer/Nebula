import { IDBFactory } from 'fake-indexeddb'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createIndexedDbBackend } from './indexedDbBackend.ts'
import { createMemoryBackend } from './memoryBackend.ts'
import { createSaveStorage } from './saveStorage.ts'

beforeEach(() => {
  vi.stubGlobal('indexedDB', new IDBFactory())
})

describe.each([
  ['mémoire', createMemoryBackend],
  ['IndexedDB', () => createIndexedDbBackend('test')],
])('sauvegarde (%s)', (_name, createBackend) => {
  function setup() {
    let time = 0
    const backend = createBackend()
    return { backend, storage: createSaveStorage(backend, () => ++time) }
  }

  it('enregistre une copie et la relit', async () => {
    const { storage } = setup()
    const data = { seed: 'x', values: [1] }
    await storage.save('a', data)
    data.values.push(2)
    expect((await storage.load('a'))?.data).toEqual({ seed: 'x', values: [1] })
    expect(await storage.load('absent')).toBeNull()
  })

  it('liste les plus récentes d’abord et supprime', async () => {
    const { storage } = setup()
    await storage.save('a', 1)
    await storage.save('b', 2)
    expect((await storage.list()).records.map((r) => r.id)).toEqual(['b', 'a'])
    await storage.remove('b')
    expect((await storage.list()).records.map((r) => r.id)).toEqual(['a'])
  })

  it('refuse un identifiant vide', async () => {
    await expect(setup().storage.save(' ', 1)).rejects.toMatchObject({
      code: 'invalid-id',
    })
  })

  it('refuse un format inconnu sans l’effacer', async () => {
    const { backend, storage } = setup()
    await backend.put({ id: 'futur', schemaVersion: 99, savedAt: 0, data: 0 })
    await expect(storage.load('futur')).rejects.toMatchObject({
      code: 'unsupported-version',
    })
    expect(await storage.list()).toEqual({ records: [], unreadable: 1 })
    expect(await backend.get('futur')).toBeDefined()
  })
})
