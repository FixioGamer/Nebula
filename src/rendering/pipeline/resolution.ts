/*
 * Résolution adaptative : on dessine moins de points quand la carte graphique
 * peine, et on revient à la pleine finesse quand elle a de la marge.
 */

export const MIN_SCALE = 0.5

/** Temps de dessin visé, en millisecondes : 60 images par seconde avec marge. */
const SLOW_MS = 14
const AIM_MS = 12
const FAST_MS = 9
/** Repli quand le temps de la carte n'est pas mesurable. */
const SLOW_FPS = 50
const FAST_FPS = 58

/** Nouvelle échelle (1 : pleine résolution) après une mesure d'environ 1 s. */
export function nextScale(
  scale: number,
  gpuMs: number | null,
  framesPerSecond: number,
): number {
  let next = scale
  if (gpuMs !== null) {
    // Le coût suit le nombre de points, donc le carré de l'échelle.
    if (gpuMs > SLOW_MS) next = scale * Math.max(0.7, Math.sqrt(AIM_MS / gpuMs))
    else if (gpuMs < FAST_MS) next = scale * 1.08
  } else if (framesPerSecond < SLOW_FPS) {
    next = scale * 0.85
  } else if (framesPerSecond >= FAST_FPS) {
    next = scale * 1.05
  }
  return Math.min(1, Math.max(MIN_SCALE, next))
}
