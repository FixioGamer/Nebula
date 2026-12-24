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

/** Ajoute les tirages usuels à une suite de nombres entre 0 et 1. */
function withDraws(next: () => number): RandomSource {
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

/** Générateur Mulberry32, pour les textures et décors. */
export function createRandom(seed: number | string): RandomSource {
  let state = typeof seed === 'string' ? hashSeed(seed) : seed >>> 0

  return withDraws(() => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  })
}

/** Quatre entiers de 32 bits tirés d'un texte (cyrb128). */
export function hash128(text: string): [number, number, number, number] {
  let h1 = 1779033703
  let h2 = 3144134277
  let h3 = 1013904242
  let h4 = 2773480762
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i)
    h1 = h2 ^ Math.imul(h1 ^ code, 597399067)
    h2 = h3 ^ Math.imul(h2 ^ code, 2869860233)
    h3 = h4 ^ Math.imul(h3 ^ code, 951274213)
    h4 = h1 ^ Math.imul(h4 ^ code, 2716044179)
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067)
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233)
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213)
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179)
  h1 ^= h2 ^ h3 ^ h4
  return [h1 >>> 0, (h2 ^ h1) >>> 0, (h3 ^ h1) >>> 0, (h4 ^ h1) >>> 0]
}

/**
 * Générateur SFC32 à état de 128 bits, pour les objets de l'univers : avec
 * 32 bits, deux mondes finiraient par être identiques parmi des millions.
 */
export function createWideRandom(state: readonly [number, number, number, number]) {
  let [a, b, c, d] = state
  const step = () => {
    const result = (((a + b) | 0) + d) | 0
    d = (d + 1) | 0
    a = b ^ (b >>> 9)
    b = (c + (c << 3)) | 0
    c = (((c << 21) | (c >>> 11)) + result) | 0
    return (result >>> 0) / 4294967296
  }
  // Les premiers tirages ressemblent encore à la graine.
  for (let i = 0; i < 12; i++) step()
  return withDraws(step)
}
