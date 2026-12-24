import type { SaveStorage } from '../persistence/index.ts'
import { INITIAL_CLOCK, parseClock, type ClockState } from '../simulation/index.ts'

export const clockId = (universeId: string) => `clock:${universeId}`

/** Une horloge illisible lève une erreur : elle ne doit pas être écrasée. */
export async function loadClock(
  storage: SaveStorage,
  universeId: string,
): Promise<ClockState> {
  const record = await storage.load(clockId(universeId))
  if (!record) return INITIAL_CLOCK
  const clock = parseClock(record.data)
  if (!clock) throw new Error('Horloge enregistrée illisible.')
  return clock
}

export async function saveClock(
  storage: SaveStorage,
  universeId: string,
  clock: ClockState,
) {
  await storage.save(clockId(universeId), clock)
}
