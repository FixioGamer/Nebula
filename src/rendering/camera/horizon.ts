import { Matrix4, Quaternion, Vector3 } from 'three'

/** Dépression de l'horizon géométrique, sans réfraction. Même unité pour R et h. */
export function horizonDip(radius: number, height: number) {
  if (!(radius > 0 && height >= 0)) throw new RangeError('Rayon ou altitude invalide')
  return Math.acos(radius / (radius + height))
}

/** Point de vue au crépuscule le plus proche dans le plan de la caméra et du Soleil.
 * Le centre du disque reste au-dessus de la couche nuageuse de référence. */
export function twilightView(
  position: Vector3,
  light: Vector3,
  radius: number,
  height: number,
  cloudHeight: number,
) {
  const sun = light.clone().normalize()
  const side = position.clone().normalize()
  side.addScaledVector(sun, -side.dot(sun))
  if (side.lengthSq() < 1e-10) {
    side.set(0, Math.abs(sun.y) < 0.9 ? 1 : 0, Math.abs(sun.y) < 0.9 ? 0 : 1).cross(sun)
  }
  const elevation = 0.024 - horizonDip(radius + cloudHeight, height - cloudHeight)
  const up = side
    .normalize()
    .multiplyScalar(Math.cos(elevation))
    .addScaledVector(sun, Math.sin(elevation))
  const forward = sun.clone().addScaledVector(up, -0.055).normalize()
  const orientation = new Quaternion().setFromRotationMatrix(
    new Matrix4().lookAt(new Vector3(), forward, up),
  )
  return { up, orientation }
}

/** Vise le satellite depuis un point proche du terminateur. Le décalage entre
 * l'observateur et le centre du monde intervient aussi dans le cadrage. */
export function moonView(center: Vector3, light: Vector3, observerRadius: number) {
  const axis = center.clone().normalize()
  const side = axis.clone().cross(light)
  if (side.lengthSq() < 1e-10)
    side
      .set(0, Math.abs(axis.y) < 0.9 ? 1 : 0, Math.abs(axis.y) < 0.9 ? 0 : 1)
      .cross(axis)
  // Privilégier le bord éclairé sans déplacer le satellite.
  const day = light.clone().normalize()
  day.addScaledVector(axis, -axis.dot(day))
  const up = side
    .normalize()
    .addScaledVector(day, 0.72)
    .normalize()
    .addScaledVector(axis, 0.09)
    .normalize()
  const forward = center.clone().addScaledVector(up, -observerRadius).normalize()
  const orientation = new Quaternion().setFromRotationMatrix(
    new Matrix4().lookAt(new Vector3(), forward, up),
  )
  return { up, orientation }
}
