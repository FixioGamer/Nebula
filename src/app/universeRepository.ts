import type { SaveStorage } from '../persistence/index.ts'
import { clockId } from './clockPersistence.ts'
import {
  parseUniverse,
  renameUniverse,
  type UniverseDefinition,
} from '../simulation/index.ts'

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

    /** Change le nom ; l'identifiant, donc l'horloge, reste le même. */
    async rename(id: string, name: string): Promise<void> {
      const universe = parseUniverse((await storage.load(id))?.data)
      if (!universe) throw new Error('Univers introuvable ou illisible.')
      const renamed = renameUniverse(universe, name)
      if (!renamed.ok) throw new RangeError(renamed.error)
      await storage.save(id, renamed.universe)
    },

    /** Supprime l'univers et son horloge. */
    async remove(id: string): Promise<void> {
      await storage.remove(id)
      await storage.remove(clockId(id))
    },
  }
}

export type UniverseRepository = ReturnType<typeof createUniverseRepository>
