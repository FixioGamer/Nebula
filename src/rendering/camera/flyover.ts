import { Matrix4, Quaternion, Vector3 } from 'three'
import type { Family } from '../bench/families.ts'
import { UNIVERSE_ZOOM } from './orbit.ts'
import { clampAltitude, type ZoomRange } from './zoom.ts'
import type { Vec3 } from './flight.ts'

export const CLOUD_HEIGHT = 0.006
export function flyoverProfile(family: Family) {
  const giant = family === 'gas' || family === 'neptune'
  return {
    ...UNIVERSE_ZOOM,
    giant,
    minAltitude: giant ? CLOUD_HEIGHT + 0.0006 : 0.00032,
    arrival: giant ? CLOUD_HEIGHT + 0.0015 : 0.00055,
  }
}

/** Repère tangent. La direction de visée initiale suit le nord, y compris
 * à proximité des pôles où le plan de voyage borne la latitude. */
export function flyoverView(position: Vector3) {
  const up = position.clone().normalize()
  const longitude = Math.atan2(up.x, up.z)
  const east = new Vector3(Math.cos(longitude), 0, -Math.sin(longitude))
  const north = up.clone().cross(east)
  const basis = new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(east, up, north.negate()),
  )
  return { up, basis }
}

/** Déplacement sur un arc de grand cercle. Le même déplacement angulaire
 * transporte le repère sans réinitialiser le cap au passage d'un pôle. */
export function advanceFlyover(
  position: Vector3,
  basis: Quaternion,
  yaw: number,
  velocity: Vec3,
  seconds: number,
  boost: boolean,
  range: ZoomRange,
) {
  const h = position.length() - range.surfaceRadius
  const step = h * 0.8 * seconds * (boost ? 4 : 1)
  const height = clampAltitude(h + step * velocity[1], range)
  const up = position.clone().normalize()
  const tangent = new Vector3(velocity[0], 0, velocity[2])
    .applyAxisAngle(new Vector3(0, 1, 0), yaw)
    .applyQuaternion(basis)
  const distance = tangent.length() * step
  if (distance > 0) {
    const axis = up.clone().cross(tangent).normalize()
    const rotation = new Quaternion().setFromAxisAngle(axis, distance / position.length())
    up.applyQuaternion(rotation)
    basis.premultiply(rotation).normalize()
  }
  position.copy(up).multiplyScalar(range.surfaceRadius + height)
}
