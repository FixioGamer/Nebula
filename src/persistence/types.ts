export const SAVE_SCHEMA_VERSION = 1

export interface SaveRecord {
  readonly id: string
  readonly schemaVersion: number
  /** Heure réelle de la sauvegarde, en millisecondes. */
  readonly savedAt: number
  readonly data: unknown
}

/** Stockage brut. Un serveur pourra en fournir une autre version. */
export interface StorageBackend {
  get: (id: string) => Promise<unknown>
  put: (record: SaveRecord) => Promise<void>
  delete: (id: string) => Promise<void>
  getAll: () => Promise<unknown[]>
}

export type SaveErrorCode = 'invalid-id' | 'corrupted' | 'unsupported-version'

export class SaveError extends Error {
  readonly code: SaveErrorCode

  constructor(code: SaveErrorCode, message: string) {
    super(message)
    this.name = 'SaveError'
    this.code = code
  }
}
