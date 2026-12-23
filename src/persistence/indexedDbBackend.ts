import type { StorageBackend } from './types.ts'

const STORE = 'saves'

function openDatabase(name: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Base inaccessible.'))
  })
}

export function createIndexedDbBackend(name = 'nebula'): StorageBackend {
  let database: Promise<IDBDatabase> | undefined

  async function run<T>(
    mode: IDBTransactionMode,
    action: (store: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T> {
    database ??= openDatabase(name).catch((error: unknown) => {
      database = undefined // Permet un nouvel essai.
      throw error
    })
    const transaction = (await database).transaction(STORE, mode)
    const request = action(transaction.objectStore(STORE))
    // On attend la fin de la transaction : l'écriture est alors validée.
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve(request.result)
      transaction.onabort = () =>
        reject(transaction.error ?? new Error('Transaction annulée.'))
    })
  }

  return {
    get: (id) => run('readonly', (store) => store.get(id)),
    put: async (record) => {
      await run('readwrite', (store) => store.put(record))
    },
    delete: async (id) => {
      await run('readwrite', (store) => store.delete(id))
    },
    getAll: () => run('readonly', (store) => store.getAll()),
  }
}
