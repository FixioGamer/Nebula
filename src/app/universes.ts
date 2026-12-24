import { createIndexedDbBackend, createSaveStorage } from '../persistence/index.ts'
import { createUniverseRepository } from './universeRepository.ts'

/** Le dépôt des univers utilisé par l'application. */
export const universes = createUniverseRepository(
  createSaveStorage(createIndexedDbBackend(), () => Date.now()),
)
