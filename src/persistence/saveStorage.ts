import {
  SAVE_SCHEMA_VERSION,
  SaveError,
  type SaveRecord,
  type StorageBackend,
} from './types.ts'

function parseRecord(value: unknown): SaveRecord {
  const record = value as Partial<SaveRecord> | null
  if (
    typeof record?.id !== 'string' ||
    typeof record.schemaVersion !== 'number' ||
    typeof record.savedAt !== 'number' ||
    !('data' in record)
  ) {
    throw new SaveError('corrupted', 'Sauvegarde illisible.')
  }
  if (record.schemaVersion !== SAVE_SCHEMA_VERSION) {
    throw new SaveError(
      'unsupported-version',
      `Version de sauvegarde non prise en charge : ${record.schemaVersion}.`,
    )
  }
  return record as SaveRecord
}

export function createSaveStorage(backend: StorageBackend, now: () => number) {
  return {
    async save(id: string, data: unknown): Promise<SaveRecord> {
      if (id.trim() === '') throw new SaveError('invalid-id', 'Identifiant vide.')
      const record = { id, schemaVersion: SAVE_SCHEMA_VERSION, savedAt: now(), data }
      await backend.put(record)
      return record
    },

    async load(id: string): Promise<SaveRecord | null> {
      const value = await backend.get(id)
      return value === undefined ? null : parseRecord(value)
    },

    /** Les plus récentes d'abord. Les entrées illisibles sont comptées, pas effacées. */
    async list(): Promise<{ records: SaveRecord[]; unreadable: number }> {
      const records: SaveRecord[] = []
      let unreadable = 0
      for (const value of await backend.getAll()) {
        try {
          records.push(parseRecord(value))
        } catch (error) {
          if (!(error instanceof SaveError)) throw error
          unreadable++
        }
      }
      records.sort((a, b) => b.savedAt - a.savedAt)
      return { records, unreadable }
    },

    remove: (id: string): Promise<void> => backend.delete(id),
  }
}

export type SaveStorage = ReturnType<typeof createSaveStorage>
