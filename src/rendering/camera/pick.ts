import { hitSphere } from './travel.ts'

type Point = readonly [number, number, number]

/** Un objet de la scène que l'on peut sélectionner. */
export interface Selectable {
  readonly id: string
  readonly name: string
  /** Ce que l'objet est réellement. */
  readonly note: string
  /** Grandeurs connues de l'objet, déjà en clair. */
  readonly facts?: readonly { readonly label: string; readonly value: string }[]
  readonly center: Point
  readonly radius: number
  readonly distant?: boolean
}

const minus = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]

/** Distance jusqu'à l'objet le long du rayon, ou null s'il est manqué. */
function distanceTo(origin: Point, direction: Point, object: Selectable) {
  const local = minus(object.distant ? [0, 0, 0] : origin, object.center)
  const hit = hitSphere(local, direction, object.radius)
  return hit && Math.hypot(...minus(hit, local))
}

/**
 * L'objet désigné par un rayon. Un objet trop petit à l'écran reste
 * sélectionnable à moins de `minAngle` radians de son centre, s'il est visible.
 */
export function pickObject(
  origin: Point,
  direction: Point,
  objects: readonly Selectable[],
  minAngle: number,
): Selectable | null {
  let best: Selectable | null = null
  let nearest = Infinity
  for (const object of objects) {
    const distance = distanceTo(origin, direction, object)
    if (distance !== null && distance < nearest) {
      best = object
      nearest = distance
    }
  }
  if (best) return best

  let closest = minAngle
  const length = Math.hypot(...direction)
  for (const object of objects) {
    const to = object.distant ? object.center : minus(object.center, origin)
    const distance = Math.hypot(...to)
    const cos =
      (to[0] * direction[0] + to[1] * direction[1] + to[2] * direction[2]) /
      (distance * length)
    const angle = Math.acos(Math.min(1, Math.max(-1, cos)))
    if (angle >= closest) continue
    const hidden = objects.some((other) => {
      if (other === object) return false
      const before = distanceTo(origin, to, other)
      return before !== null && before < distance
    })
    if (hidden) continue
    best = object
    closest = angle
  }
  return best
}

/** Au-delà, c'est un glissement et non un clic. */
const CLICK_SLOP = 5

export function isClick(
  from: { readonly x: number; readonly y: number },
  to: { readonly x: number; readonly y: number },
) {
  return Math.hypot(to.x - from.x, to.y - from.y) <= CLICK_SLOP
}
