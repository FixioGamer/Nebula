import type { SaveStorage } from '../persistence/index.ts'
import { toQualityLevel, toSensitivity, type QualityLevel } from '../config/index.ts'

const ID = 'settings'

export interface SavedSettings {
  readonly quality: QualityLevel
  readonly sensitivity: number
}

export async function loadSettings(storage: SaveStorage): Promise<SavedSettings> {
  const data = (await storage.load(ID))?.data as
    { quality?: unknown; sensitivity?: unknown } | undefined
  return {
    quality: toQualityLevel(data?.quality),
    sensitivity: toSensitivity(data?.sensitivity),
  }
}

export async function saveSettings(storage: SaveStorage, settings: SavedSettings) {
  await storage.save(ID, { ...settings })
}
