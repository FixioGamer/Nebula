/*
 * Zoom continu : on agit sur l'altitude au-dessus de la surface, pas sur la
 * distance au centre. Chaque cran en garde la même proportion : rapide de loin,
 * de plus en plus lent à l'approche, sans jamais traverser.
 */

export interface ZoomRange {
  /** Rayon de l'objet regardé, centré à l'origine. */
  readonly surfaceRadius: number
  readonly minAltitude: number
  readonly maxAltitude: number
}

/** Vitesse de l'adoucissement : part restante divisée par e en 1/9 de seconde. */
const EASING = 9

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export const clampAltitude = (altitude: number, range: ZoomRange) =>
  clamp(altitude, range.minAltitude, range.maxAltitude)

/** Nouvelle altitude visée ; un facteur inférieur à 1 rapproche. */
export const zoomAltitude = (altitude: number, factor: number, range: ZoomRange) =>
  clampAltitude(altitude * factor, range)

/** Facteur d'un mouvement de molette (deltaMode : 0 points, 1 lignes, 2 pages). */
export function wheelFactor(delta: number, deltaMode: number): number {
  const pixels = delta * (deltaMode === 0 ? 1 : deltaMode === 1 ? 33 : 100)
  // Borné : un geste brusque ne doit pas traverser toute l'échelle.
  return Math.exp(clamp(pixels, -300, 300) * 0.0018)
}

/** Avance vers l'altitude visée, à vitesse égale en proportion. */
export function easeAltitude(current: number, target: number, seconds: number): number {
  const next = target * (current / target) ** Math.exp(-EASING * Math.max(0, seconds))
  return Math.abs(next / target - 1) < 0.001 ? target : next
}

/** Chaque approche diminue l'altitude sans éloigner une caméra déjà proche. */
export function approachHeight(altitude: number, range: ZoomRange) {
  return clampAltitude(Math.min(altitude * 0.5, 0.4 * range.surfaceRadius), range)
}

/** Ralentit seulement l'animation de présentation pour pouvoir observer la matière.
 * Le temps de la simulation reste indépendant de la distance. */
export function previewRate(altitude: number) {
  return Math.max(0, Math.min(1, altitude / 0.4))
}
