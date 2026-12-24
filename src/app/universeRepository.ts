import type { SaveStorage } from '../persistence/index.ts'
import { clockId } from './clockPersistence.ts'
import { parseUniverse, type UniverseDefinition } from '../simulation/index.ts'

const PREFIX = 'universe:'

export interface StoredUniverse extends UniverseDefinition {
  readonly id: string
}

export interface UniverseList {
  readonly universes: readonly StoredUniverse[]
  /** Sauvegardes présentes mais illisibles : elles sont conservées. */
  readonly unreadable: number
}

export function createUniverseRepository(storage: SaveStorage) {
  return {
    async list(): Promise<UniverseList> {
      const { records, unreadable } = await storage.list()
      const universes: StoredUniverse[] = []
      let invalid = unreadable
      for (const record of records) {
        if (!record.id.startsWith(PREFIX)) continue
        const universe = parseUniverse(record.data)
        if (universe) universes.push({ id: record.id, ...universe })
        else invalid++
      }
      return { universes, unreadable: invalid }
    },

    async add(key: string, universe: UniverseDefinition): Promise<void> {
      await storage.save(PREFIX + key, universe)
    },

    /** Supprime l'univers et son horloge. */
    async remove(id: string): Promise<void> {
      await storage.remove(id)
      await storage.remove(clockId(id))
    },
  }
}

export type UniverseRepository = ReturnType<typeof createUniverseRepository>
