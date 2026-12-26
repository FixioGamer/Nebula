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

export const NAME_MAX_LENGTH = 60
export const SEED_MAX_LENGTH = 64

export interface UniverseInput {
  readonly name: string
  readonly seed: string
}

export type UniverseErrors = Partial<Record<keyof UniverseInput, string>>

export type UniverseCreation =
  | { readonly ok: true; readonly universe: UniverseDefinition }
  | { readonly ok: false; readonly errors: UniverseErrors }

function checkText(value: string, max: number, missing: string) {
  if (value === '') return missing
  if (value.length > max) return `${max} caractères au maximum.`
  return undefined
}

export function createUniverse(
  input: UniverseInput,
  createdAt: number,
): UniverseCreation {
  const name = input.name.trim()
  const seed = input.seed.trim()
  const nameError = checkText(name, NAME_MAX_LENGTH, 'Donnez un nom à cet univers.')
  const seedError = checkText(seed, SEED_MAX_LENGTH, 'Indiquez une graine.')
  if (nameError || seedError) {
    return {
      ok: false,
      errors: {
        ...(nameError && { name: nameError }),
        ...(seedError && { seed: seedError }),
      },
    }
  }
  return { ok: true, universe: { name, seed, createdAt } }
}

export type UniverseRenaming =
  | { readonly ok: true; readonly universe: UniverseDefinition }
  | { readonly ok: false; readonly error: string }

/** Seul le nom change : la graine, donc le contenu, reste la même. */
export function renameUniverse(
  universe: UniverseDefinition,
  name: string,
): UniverseRenaming {
  const next = name.trim()
  const error = checkText(next, NAME_MAX_LENGTH, 'Donnez un nom à cet univers.')
  if (error) return { ok: false, error }
  const { seed, createdAt } = universe
  return { ok: true, universe: { name: next, seed, createdAt } }
}
