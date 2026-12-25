import { dot, max, sqrt } from 'three/tsl'
import type { Node } from 'three/webgpu'

/**
 * Intersection d'un rayon (direction unitaire) avec une sphère centrée à
 * l'origine. `hit` négatif : le rayon passe à côté.
 */
export function raySphere(origin: Node<'vec3'>, direction: Node<'vec3'>, radius: number) {
  const b = dot(origin, direction).toVar()
  const d = b
    .mul(b)
    .sub(dot(origin, origin))
    .add(radius * radius)
    .toVar()
  const s = sqrt(max(d, 0)).toVar()
  return { near: b.negate().sub(s), far: b.negate().add(s), hit: d }
}
