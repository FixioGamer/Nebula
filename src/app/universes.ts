import { storage } from './storage.ts'
import { createUniverseRepository } from './universeRepository.ts'

/** Le dépôt des univers utilisé par l'application. */
export const universes = createUniverseRepository(storage)
