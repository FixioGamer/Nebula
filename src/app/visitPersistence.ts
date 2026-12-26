import type { SaveStorage } from '../persistence/index.ts'

/* Gardé à part des réglages : « réglages d'origine » ne doit pas y toucher. */
const ID = 'visit'

export async function loadWelcomeSeen(storage: SaveStorage): Promise<boolean> {
  const data = (await storage.load(ID))?.data as { welcomeSeen?: unknown } | undefined
  return data?.welcomeSeen === true
}

export async function saveWelcomeSeen(storage: SaveStorage) {
  await storage.save(ID, { welcomeSeen: true })
}
