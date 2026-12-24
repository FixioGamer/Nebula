import type { SaveStorage } from '../persistence/index.ts'
import { toQualityLevel, type QualityLevel } from '../config/index.ts'

const ID = 'settings'

export async function loadQuality(storage: SaveStorage): Promise<QualityLevel> {
  const data = (await storage.load(ID))?.data as { quality?: unknown } | undefined
  return toQualityLevel(data?.quality)
}

export async function saveQuality(storage: SaveStorage, quality: QualityLevel) {
  await storage.save(ID, { quality })
}
