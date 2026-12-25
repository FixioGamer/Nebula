/*
 * Commandes au clavier de la caméra orbitale, en coordonnées sphériques autour
 * du point regardé. La souris et le tactile sont gérés par OrbitControls.
 */

export interface Orbit {
  readonly radius: number
  /** Angle depuis le pôle, en radians. */
  readonly phi: number
  /** Angle autour de l'axe vertical, en radians. */
  readonly theta: number
}

export const MIN_DISTANCE = 2.5
export const MAX_DISTANCE = 40

const TURN = Math.PI / 36
const ZOOM = 1.12
/** On s'arrête juste avant les pôles, où la vue basculerait. */
const POLE = 0.05

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** Position après une touche, ou null si la touche ne commande pas la caméra. */
export function orbitFromKey(orbit: Orbit, key: string): Orbit | null {
  const { radius, phi, theta } = orbit
  const turned = (dTheta: number, dPhi: number) => ({
    radius,
    theta: theta + dTheta,
    phi: clamp(phi + dPhi, POLE, Math.PI - POLE),
  })
  const zoomed = (factor: number) => ({
    phi,
    theta,
    radius: clamp(radius * factor, MIN_DISTANCE, MAX_DISTANCE),
  })

  switch (key) {
    case 'ArrowLeft':
      return turned(-TURN, 0)
    case 'ArrowRight':
      return turned(TURN, 0)
    case 'ArrowUp':
      return turned(0, -TURN)
    case 'ArrowDown':
      return turned(0, TURN)
    case '+':
    case '=':
      return zoomed(1 / ZOOM)
    case '-':
      return zoomed(ZOOM)
    default:
      return null
  }
}
