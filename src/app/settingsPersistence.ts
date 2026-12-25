import type { SaveStorage } from '../persistence/index.ts'
import {
  toFieldOfView,
  toQualityLevel,
  toSensitivity,
  type CameraPreferences,
  type QualityLevel,
} from '../config/index.ts'

const ID = 'settings'

export interface SavedSettings extends CameraPreferences {
  readonly quality: QualityLevel
}

export async function loadSettings(storage: SaveStorage): Promise<SavedSettings> {
  const data = (await storage.load(ID))?.data as
    { quality?: unknown; sensitivity?: unknown; fieldOfView?: unknown } | undefined
  return {
    quality: toQualityLevel(data?.quality),
    sensitivity: toSensitivity(data?.sensitivity),
    fieldOfView: toFieldOfView(data?.fieldOfView),
  }
}

export async function saveSettings(storage: SaveStorage, settings: SavedSettings) {
  await storage.save(ID, { ...settings })
}
