/** Ce qui suffit à retrouver un univers : tout le reste découle de la graine. */
export interface UniverseDefinition {
  readonly name: string
  readonly seed: string
  /** Heure réelle de création, en millisecondes. */
  readonly createdAt: number
}

/** Vérifie une donnée d'origine inconnue ; renvoie null si elle n'est pas un univers. */
export function parseUniverse(value: unknown): UniverseDefinition | null {
  const { name, seed, createdAt } = (value ?? {}) as Partial<UniverseDefinition>
  if (typeof name !== 'string' || name.trim() === '') return null
  if (typeof seed !== 'string' || seed === '') return null
  if (typeof createdAt !== 'number' || !Number.isFinite(createdAt)) return null
  return { name, seed, createdAt }
}
