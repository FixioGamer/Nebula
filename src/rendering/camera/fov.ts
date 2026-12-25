/** Au-delà, la perspective se déforme trop, même sur un écran très étroit. */
const WIDEST = 80

/**
 * Angle vertical à utiliser pour une fenêtre de proportion `aspect` (largeur sur
 * hauteur). Sur un écran en hauteur, on l'ouvre pour voir aussi large que haut.
 */
export function verticalFov(chosen: number, aspect: number): number {
  if (!(aspect > 0) || aspect >= 1) return chosen
  const half = Math.tan((chosen * Math.PI) / 360) / aspect
  return Math.min(WIDEST, (Math.atan(half) * 360) / Math.PI)
}
