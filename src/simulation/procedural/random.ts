/*
 * Le générateur de hasard de tout NEBULA : une même graine redonne la même
 * suite, sur toute machine (calculs sur des entiers de 32 bits).
 */

/**
 * À augmenter si la suite produite change : les univers enregistrés ne
 * redonneraient plus les mêmes mondes.
 */
export const RANDOM_VERSION = 1

/** Réduit un texte en un entier de 32 bits (FNV-1a). */
export function hashSeed(text: string): number {
  // « é » saisi en un ou deux caractères doit donner la même graine.
  const normalized = text.normalize('NFC')
  let hash = 2166136261
  for (let i = 0; i < normalized.length; i++) {
    hash = Math.imul(hash ^ normalized.charCodeAt(i), 16777619)
  }
  return hash >>> 0
}

export interface RandomSource {
  /** Entre 0 inclus et 1 exclu. */
  readonly next: () => number
  /** Entre min inclus et max exclu. */
  readonly range: (min: number, max: number) => number
  /** Entier entre min et max, tous deux inclus. */
  readonly integer: (min: number, max: number) => number
  /** Loi normale de moyenne 0 et d'écart type 1. */
  readonly gaussian: () => number
  readonly pick: <T>(items: readonly T[]) => T
  /** Choisit selon des poids : un poids double est tiré deux fois plus souvent. */
  readonly weighted: <T>(choices: readonly (readonly [T, number])[]) => T
}

/** Générateur Mulberry32. */
export function createRandom(seed: number | string): RandomSource {
  let state = typeof seed === 'string' ? hashSeed(seed) : seed >>> 0

  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const range = (min: number, max: number) => min + next() * (max - min)
  const integer = (min: number, max: number) => min + Math.floor(next() * (max - min + 1))
  const gaussian = () =>
    Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next())

  function pick<T>(items: readonly T[]): T {
    if (items.length === 0) throw new RangeError('Rien à choisir.')
    return items[Math.floor(next() * items.length)]!
  }

  function weighted<T>(choices: readonly (readonly [T, number])[]): T {
    let total = 0
    for (const [, weight] of choices) {
      if (!(weight >= 0) || !Number.isFinite(weight)) {
        throw new RangeError('Poids invalide.')
      }
      total += weight
    }
    if (total <= 0) throw new RangeError('Aucun choix possible.')
    let remaining = next() * total
    for (const [value, weight] of choices) {
      remaining -= weight
      if (remaining < 0) return value
    }
    // Arrondi : on rend le dernier choix de poids non nul.
    return choices.findLast(([, weight]) => weight > 0)![0]
  }

  return { next, range, integer, gaussian, pick, weighted }
}
