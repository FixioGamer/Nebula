import { Vector2, Vector3, type Texture } from 'three'
import {
  acos,
  atan,
  dot,
  float,
  Fn,
  length,
  Loop,
  max,
  mix,
  normalize,
  output,
  positionLocal,
  smoothstep,
  texture,
  uniform,
  vec2,
  vec3,
  vec4,
} from 'three/tsl'
import type { Node } from 'three/webgpu'
import { raySphere } from './raySphere.ts'

/** Hauteur, en rayons de planète, de la valeur maximale de la carte du relief. */
const RELIEF = 0.016
/** Part de la lumière directe qu'un nuage opaque retient. */
const CLOUD_DIMMING = 0.75
const STEPS = 24
/** Plus long trajet examiné vers le soleil, en rayons de planète. */
const REACH = 0.1
/** Enfoncement du rayon sous le relief qui donne une ombre complète. */
const PENUMBRA = 0.0004

/** Coordonnées de texture d'une direction, comme celles de SphereGeometry. */
const sphereUv = (n: Node<'vec3'>) =>
  vec2(atan(n.z, n.x.negate()).div(2 * Math.PI), float(1).sub(acos(n.y).div(Math.PI)))

/**
 * Ombres de la surface : nuages et relief entre le sol et le soleil. La planète
 * n'ayant qu'une lumière directe, on atténue toute la couleur calculée.
 */
export function createPlanetShadows(options: {
  readonly elevation: Texture
  readonly clouds: Texture
  readonly cloudRadius: number
}) {
  /** Direction du soleil dans le repère de la surface. */
  const sun = uniform(new Vector3(0, 0, 1))
  /** Cosinus et sinus du passage de la surface aux nuages. */
  const drift = uniform(new Vector2(1, 0))
  const strength = uniform(1)

  // Niveau 0 imposé : la couture des longitudes fausserait le choix automatique.
  const heightAt = (n: Node<'vec3'>) =>
    texture(options.elevation, sphereUv(n)).level(float(0)).r.mul(RELIEF)

  const light = Fn(() => {
    const point = normalize(positionLocal).toVar()
    const start = point.mul(heightAt(point).add(1.00005)).toVar()

    const terrain = float(1).toVar()
    Loop(STEPS, ({ i }) => {
      // Pas serrés près du point, plus larges au loin.
      const share = float(i).add(1).div(STEPS)
      const q = start.add(sun.mul(share.mul(share).mul(REACH))).toVar()
      const depth = heightAt(normalize(q)).sub(length(q).sub(1))
      terrain.assign(terrain.min(float(1).sub(depth.div(PENUMBRA)).clamp(0, 1)))
    })

    const exit = raySphere(point, sun, options.cloudRadius).far
    const above = normalize(point.add(sun.mul(max(exit, 0)))).toVar()
    const inClouds = vec3(
      above.x.mul(drift.x).add(above.z.mul(drift.y)),
      above.y,
      above.z.mul(drift.x).sub(above.x.mul(drift.y)),
    ).toVar()
    const cover = texture(options.clouds, sphereUv(inClouds)).level(float(1)).a
    const sky = float(1).sub(cover.mul(CLOUD_DIMMING))

    // Une normale locale peut encore faire face au Soleil côté nuit.
    // La planète occulte le disque, même sans les ombres détaillées.
    const daylight = smoothstep(-0.005, 0.095, dot(point, sun))
    return mix(float(1), terrain.mul(sky), strength).mul(daylight)
  })

  return {
    outputNode: vec4(output.rgb.mul(light()), output.a),
    /** `surfaceAngle` et `cloudAngle` : rotations autour de l'axe des pôles. */
    update(worldSun: Vector3, surfaceAngle: number, cloudAngle: number) {
      sun.value.copy(worldSun).applyAxisAngle(new Vector3(0, 1, 0), -surfaceAngle)
      const angle = surfaceAngle - cloudAngle
      drift.value.set(Math.cos(angle), Math.sin(angle))
    },
    setEnabled(enabled: boolean) {
      strength.value = enabled ? 1 : 0
    },
  }
}
