import { createIndexedDbBackend, createSaveStorage } from '../persistence/index.ts'

/** La sauvegarde locale utilisée par l'application. */
export const storage = createSaveStorage(createIndexedDbBackend(), () => Date.now())
