/*
 * Exposition automatique, comme un œil ou un appareil photo : on mesure la
 * lumière réelle (HDR) de la scène, puis on s'y adapte progressivement.
 * Les valeurs sont en « crans » : un cran de plus double la lumière.
 */

/** Luminance que l'on veut obtenir pour la moyenne des zones éclairées. */
export const KEY_VALUE = 0.18

/** Les parties claires (98e centile) ne doivent pas être poussées au-delà. */
export const HIGHLIGHT_LIMIT = 1.4

/** En dessous, c'est le vide de l'espace : il ne doit pas compter. */
const BLACK = 0.002

/** Bornes : la nuit reste la nuit, et le jour ne devient pas gris. */
export const MIN_STOPS = -2
export const MAX_STOPS = 2.5

/** Vitesses d'adaptation par seconde : l'œil s'habitue plus vite à la lumière. */
const TO_BRIGHT = 3
const TO_DARK = 1

/**
 * Exposition visée d'après des pixels RGBA linéaires. La moyenne est géométrique
 * sur les pixels éclairés, sans les 2 % les plus vifs (reflets). Elle est
 * plafonnée pour que les zones claires ne soient pas brûlées.
 */
export function meterStops(pixels: ArrayLike<number>): number {
  const lit: number[] = []
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    const luminance =
      0.2126 * pixels[i]! + 0.7152 * pixels[i + 1]! + 0.0722 * pixels[i + 2]!
    if (luminance > BLACK) lit.push(Math.log2(luminance))
  }
  // Presque rien d'éclairé : l'œil s'ouvre au maximum.
  if (lit.length < pixels.length / 4 / 100) return MAX_STOPS
  lit.sort((a, b) => a - b)
  const kept = Math.max(1, Math.floor(lit.length * 0.98))
  let sum = 0
  for (let i = 0; i < kept; i++) sum += lit[i]!
  // La plus forte des valeurs gardées : le 98e centile.
  const protect = Math.log2(HIGHLIGHT_LIMIT) - lit[kept - 1]!
  const stops = Math.min(Math.log2(KEY_VALUE) - sum / kept, protect)
  return Math.min(MAX_STOPS, Math.max(MIN_STOPS, stops))
}

/** Rapproche l'exposition actuelle de la cible après `seconds` secondes. */
export function adaptStops(current: number, target: number, seconds: number): number {
  const speed = target < current ? TO_BRIGHT : TO_DARK
  return target + (current - target) * Math.exp(-speed * Math.max(0, seconds))
}

export const stopsToExposure = (stops: number) => 2 ** stops
