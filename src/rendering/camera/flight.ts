/*
 * Vol libre : direction voulue d'après les touches, puis déplacement borné. Les
 * touches sont lues à leur position (code), donc ZQSD marche sur un clavier
 * français comme WASD sur un clavier anglais.
 */

import type { ZoomRange } from './zoom.ts'

export type Vec3 = readonly [number, number, number]

/** Part de l'altitude parcourue par seconde : lent au sol, rapide au loin. */
const SPEED = 0.8
const BOOST = 4

/** Axes de la caméra : droite, haut, arrière (comme three.js). */
const KEYS: Readonly<Record<string, Vec3>> = {
  KeyW: [0, 0, -1],
  ArrowUp: [0, 0, -1],
  KeyS: [0, 0, 1],
  ArrowDown: [0, 0, 1],
  KeyA: [-1, 0, 0],
  ArrowLeft: [-1, 0, 0],
  KeyD: [1, 0, 0],
  ArrowRight: [1, 0, 0],
  Space: [0, 1, 0],
  KeyC: [0, -1, 0],
}

export const isFlightKey = (code: string) => code in KEYS

/** Direction unitaire dans le repère de la caméra, ou null si rien ne pousse. */
export function flightDirection(pressed: Iterable<string>): Vec3 | null {
  let x = 0
  let y = 0
  let z = 0
  for (const code of pressed) {
    const axis = KEYS[code]
    if (!axis) continue
    x += axis[0]
    y += axis[1]
    z += axis[2]
  }
  const length = Math.hypot(x, y, z)
  return length === 0 ? null : [x / length, y / length, z / length]
}

/**
 * Nouvelle position après `seconds`, direction donnée dans le repère du monde.
 * On ne traverse pas l'objet à l'origine (on glisse dessus) et on ne s'éloigne
 * pas au-delà de la limite.
 */
export function flyStep(
  position: Vec3,
  direction: Vec3,
  seconds: number,
  boost: boolean,
  range: ZoomRange,
): Vec3 {
  const nearest = range.surfaceRadius + range.minAltitude
  const farthest = range.surfaceRadius + range.maxAltitude
  const altitude = Math.hypot(...position) - range.surfaceRadius
  const step = altitude * SPEED * (boost ? BOOST : 1) * seconds
  const x = position[0] + direction[0] * step
  const y = position[1] + direction[1] * step
  const z = position[2] + direction[2] * step
  const distance = Math.hypot(x, y, z)
  const kept = Math.min(farthest, Math.max(nearest, distance))
  // Arrivé pile au centre : on reste où l'on était.
  if (distance === 0) return position
  const scale = kept / distance
  return [x * scale, y * scale, z * scale]
}
