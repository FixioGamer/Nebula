import type { StorageBackend } from './types.ts'

/** Stockage volatil, pour les tests. Il copie les données comme IndexedDB. */
export function createMemoryBackend(): StorageBackend {
  const entries = new Map<string, unknown>()
  return {
    get: (id) => Promise.resolve(structuredClone(entries.get(id))),
    put: (record) =>
      Promise.resolve().then(() => {
        entries.set(record.id, structuredClone(record))
      }),
    delete: (id) =>
      Promise.resolve().then(() => {
        entries.delete(id)
      }),
    getAll: () => Promise.resolve(structuredClone([...entries.values()])),
  }
}
