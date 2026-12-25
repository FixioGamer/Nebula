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

/** Zoom autour de l'objet témoin, de tout près à très loin. */
export const UNIVERSE_ZOOM = { surfaceRadius: 1.1, minAltitude: 0.15, maxAltitude: 40 }

const TURN = Math.PI / 36
const ZOOM = 1.25
/** On s'arrête juste avant les pôles, où la vue basculerait. */
const POLE = 0.05

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** Facteur d'altitude d'une touche de zoom, ou null. */
export function zoomFromKey(key: string): number | null {
  if (key === '+' || key === '=') return 1 / ZOOM
  return key === '-' ? ZOOM : null
}

/** Position après une flèche, ou null si la touche ne commande pas la caméra. */
export function orbitFromKey(orbit: Orbit, key: string): Orbit | null {
  const { radius, phi, theta } = orbit
  const turned = (dTheta: number, dPhi: number) => ({
    radius,
    theta: theta + dTheta,
    phi: clamp(phi + dPhi, POLE, Math.PI - POLE),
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
    default:
      return null
  }
}
