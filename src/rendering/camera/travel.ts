/*
 * Voyage automatique vers un point de vue : trajet autour de l'objet (à
 * l'origine), sans jamais le traverser, avec départ et arrivée en douceur.
 */

export interface Viewpoint {
  /** Angle depuis le pôle nord, en radians. */
  readonly phi: number
  /** Angle autour de l'axe des pôles. */
  readonly theta: number
  /** Hauteur au-dessus de la surface. */
  readonly altitude: number
}

/** On ne s'arrête pas pile au pôle, où la vue basculerait. */
const POLE = 0.05
const MIN_SECONDS = 1
const MAX_SECONDS = 4

/** Part parcourue du trajet : vitesse nulle au départ et à l'arrivée. */
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)

export function planTravel(from: Viewpoint, to: Viewpoint, surfaceRadius: number) {
  // Toujours par le plus court côté.
  const turn = Math.atan2(
    Math.sin(to.theta - from.theta),
    Math.cos(to.theta - from.theta),
  )
  const phi = Math.min(Math.PI - POLE, Math.max(POLE, to.phi))
  const angle = Math.hypot(turn * Math.sin((from.phi + phi) / 2), phi - from.phi)
  const climb = Math.log(to.altitude / from.altitude)
  const seconds = Math.min(MAX_SECONDS, MIN_SECONDS + angle * 0.8 + Math.abs(climb) * 0.4)
  return {
    seconds,
    /** Point de vue à la fraction `t` (0 à 1) de la durée. */
    at(t: number): Viewpoint {
      const s = ease(Math.min(1, Math.max(0, t)))
      // Un long trajet prend de la hauteur au milieu, comme un vol.
      const lift = Math.sin(Math.PI * s) * angle * 0.2 * surfaceRadius
      return {
        phi: from.phi + (phi - from.phi) * s,
        theta: from.theta + turn * s,
        altitude: from.altitude * Math.exp(climb * s) + lift,
      }
    },
  }
}

type Point = readonly [number, number, number]

/** Premier point d'une sphère centrée à l'origine touché par un rayon, ou null. */
export function hitSphere(origin: Point, direction: Point, radius: number) {
  const length = Math.hypot(...direction)
  const [dx, dy, dz] = [
    direction[0] / length,
    direction[1] / length,
    direction[2] / length,
  ]
  const along = origin[0] * dx + origin[1] * dy + origin[2] * dz
  const inside = along * along - (Math.hypot(...origin) ** 2 - radius * radius)
  if (inside < 0) return null
  const distance = -along - Math.sqrt(inside)
  if (distance < 0) return null
  const hit: Point = [
    origin[0] + dx * distance,
    origin[1] + dy * distance,
    origin[2] + dz * distance,
  ]
  return hit
}
