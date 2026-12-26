import { parseSettings, type UserSettings } from '../config/index.ts'
import type { SaveStorage } from '../persistence/index.ts'

const ID = 'settings'

export async function loadSettings(storage: SaveStorage): Promise<UserSettings> {
  return parseSettings((await storage.load(ID))?.data)
}

export async function saveSettings(storage: SaveStorage, settings: UserSettings) {
  await storage.save(ID, { ...settings })
}
