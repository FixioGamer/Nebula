/*
 * Résolution adaptative : on dessine moins de points quand la carte graphique
 * peine, et on revient à la pleine finesse quand elle a de la marge.
 */

import type { PerformanceBudget } from '../../config/index.ts'

export const MIN_SCALE = 0.5

/** Parts du budget : au-delà on réduit (vers AIM), en deçà de FAST on affine. */
const AIM = 12 / 14
const FAST = 9 / 14
/** Repli quand le temps de la carte n'est pas mesurable : parts de la cadence visée. */
const SLOW_RATE = 50 / 60
const FAST_RATE = 58 / 60
const DEFAULT_BUDGET: PerformanceBudget = { framesPerSecond: 60, gpuMs: 14 }

/** Nouvelle échelle (1 : pleine résolution) après une mesure d'environ 1 s. */
export function nextScale(
  scale: number,
  gpuMs: number | null,
  framesPerSecond: number,
  budget: PerformanceBudget = DEFAULT_BUDGET,
): number {
  let next = scale
  if (gpuMs !== null) {
    // Le coût suit le nombre de points, donc le carré de l'échelle.
    if (gpuMs > budget.gpuMs) {
      next = scale * Math.max(0.7, Math.sqrt((budget.gpuMs * AIM) / gpuMs))
    } else if (gpuMs < budget.gpuMs * FAST) next = scale * 1.08
  } else if (framesPerSecond < budget.framesPerSecond * SLOW_RATE) {
    next = scale * 0.85
  } else if (framesPerSecond >= budget.framesPerSecond * FAST_RATE) {
    next = scale * 1.05
  }
  return Math.min(1, Math.max(MIN_SCALE, next))
}
