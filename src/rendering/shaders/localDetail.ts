import { Vector3, type Texture } from 'three'
import {
  abs,
  cross,
  dot,
  float,
  frontFacing,
  cameraPosition,
  Fn,
  If,
  length,
  max,
  mix,
  mx_noise_float,
  normalize,
  positionLocal,
  positionView,
  sin,
  smoothstep,
  texture,
  transformNormalToView,
  vec3,
  vec4,
} from 'three/tsl'
import type { Node } from 'three/webgpu'
import { createRandom } from '../../simulation/index.ts'
import { CLOUD_HEIGHT } from '../camera/flyover.ts'
import type { Family } from '../bench/families.ts'

/** Distances en rayons. Le niveau fin disparaît avant que le motif ne scintille. */
export const DETAIL_LEVELS = [
  { frequency: 360, amplitude: 1, near: 0.11, far: 0.26 },
  { frequency: 1490, amplitude: 0.55, near: 0.03, far: 0.09 },
  { frequency: 5910, amplitude: 0.25, near: 0.012, far: 0.036 },
  { frequency: 14500, amplitude: 0.09, near: 0.012, far: 0.021 },
] as const

export function detailOrigin(seed: string) {
  const rng = createRandom(seed + '/détail-local')
  return new Vector3(rng.range(-80, 80), rng.range(-80, 80), rng.range(-80, 80))
}

/** Évaluation dans le repère du corps, indépendante des UV et de la caméra.
 * La distance oblique et l'empreinte d'un pixel commandent les fondus. */
function field(seed: string, family: Family, levels: number, cloud: boolean) {
  const origin = vec3(detailOrigin(seed))
  const wind = vec3(detailOrigin(seed + '/vent').normalize())
  const giant = family === 'gas' || family === 'neptune'
  return Fn(() => {
    const p = normalize(positionLocal).toVar()
    const distance = length(positionView).toVar()
    const footprint = max(length(p.dFdx()), length(p.dFdy())).toVar()
    const sum = float(0).toVar()
    const bands = cloud || giant
    for (const level of DETAIL_LEVELS.slice(0, levels)) {
      const frequency = level.frequency
      const fade = float(1)
        .sub(smoothstep(level.near, level.far, distance))
        .mul(float(1).sub(smoothstep(0.14, 0.44, footprint.mul(frequency))))
      If(fade.greaterThan(0), () => {
        const point = p.mul(frequency).add(origin).toVar()
        const q = bands ? point.mul(vec3(0.38, 1, 0.38)) : point
        const n = mx_noise_float(q.add(sum.mul(bands ? 1.4 : 0.68))).toVar()
        let shape: Node<'float'> = n
        if (giant && levels >= 2) {
          // Les couches de gaz se cisaillent à des échelles différentes.
          const curl = mx_noise_float(point.mul(0.61).add(n.mul(1.7)))
          const jet = mx_noise_float(q.add(vec3(curl, n, curl.negate()).mul(2.1)))
          const close = float(1).sub(smoothstep(0.013, 0.055, distance))
          shape = mix(n, jet.mul(1.4).add(n.mul(0.55)), close)
        } else if (!cloud && family === 'desert') {
          // Crêtes étirées suivant un vent constant dans le repère du monde.
          // La phase est déformée à basse fréquence pour éviter les stries droites.
          const phase = dot(point, wind)
            .mul(4.6)
            .add(sum.mul(3.2))
            .add(mx_noise_float(point.mul(0.42)).mul(4.2))
          const ridge = sin(phase.add(sin(phase).mul(0.52)))
          shape = n.mul(0.34).add(ridge.mul(0.4))
        } else if (!cloud && family === 'ice') {
          shape = n.mul(0.56).add(smoothstep(0.01, 0.12, abs(n)).sub(0.78).mul(0.42))
        }
        sum.addAssign(shape.mul(fade).mul(level.amplitude))
      })
    }
    return sum
  })()
}

export function localSurface(
  seed: string,
  family: Family,
  levels: number,
  maps: { map: Texture; normalMap: Texture; roughnessMap: Texture },
) {
  const detail = field(seed, family, levels, false)
  const rough = texture(maps.roughnessMap).g
  const giant = family === 'gas' || family === 'neptune'
  const land = smoothstep(0.47, 0.68, rough)
  const contrast = giant ? float(0.33) : mix(0.065, 0.48, land)
  // Grain de la matière, filtré indépendamment du relief pour garder les reflets stables.
  const grain = Fn(() => {
    const value = float(0).toVar()
    if (!giant && levels >= 2) {
      const p = normalize(positionLocal).toVar()
      const pixel = max(length(p.dFdx()), length(p.dFdy()))
      const close = float(1).sub(smoothstep(0.0015, 0.006, length(positionView)))
      const origin = vec3(detailOrigin(seed + '/grain'))
      for (const frequency of [12000, 43000, 97000].slice(0, levels - 1)) {
        const weight = close.mul(
          float(1).sub(smoothstep(0.14, 0.41, pixel.mul(frequency))),
        )
        If(weight.greaterThan(0), () => {
          const q = p.mul(frequency).add(origin)
          const noise = mx_noise_float(q.add(detail.mul(1.9)))
          value.addAssign(noise.mul(weight).mul(frequency === 12000 ? 0.34 : 0.21))
        })
      }
    }
    return value
  })()
  const colorNode = texture(maps.map).rgb.mul(
    detail.add(grain).mul(contrast).add(1).max(0.3),
  )
  const roughnessNode = rough.add(detail.mul(giant ? 0.02 : 0.105)).clamp(0.1, 1)
  // Gradient du relief en espace objet. Le relief de la carte globale reste présent.
  const normalNode = Fn(() => {
    const p = normalize(positionLocal).toVar()
    const base = texture(maps.normalMap).xyz.mul(2).sub(1).toVar()
    const dx = p.dFdx().toVar(),
      dy = p.dFdy().toVar()
    const alongX = cross(dy, p).toVar(),
      alongY = cross(p, dx).toVar()
    const det = dot(dx, alongX).toVar()
    const slope = alongX
      .mul(detail.dFdx())
      .add(alongY.mul(detail.dFdy()))
      .mul(det.sign())
      .div(max(abs(det), 1e-12))
    const strength = giant ? float(0.000004) : mix(0.000014, 0.000105, land)
    const perturb = slope.mul(strength).clamp(-0.4, 0.4)
    return normalize(transformNormalToView(base.sub(perturb)))
  })()
  return { colorNode, roughnessNode, normalNode }
}

export function localClouds(seed: string, family: Family, levels: number, map: Texture) {
  const detail = field(seed + '/nuages', family, levels, true)
  const base = texture(map)
  const edge = base.a.mul(float(1).sub(base.a))
  // Fondu à la traversée de la couche, pour ne pas couper la caméra avec une feuille opaque.
  const transmission = smoothstep(0.0001, 0.0012, length(positionView))
  const giant = family === 'gas' || family === 'neptune'
  const inside = float(1).sub(
    smoothstep(1 + CLOUD_HEIGHT - 0.001, 1 + CLOUD_HEIGHT, length(cameraPosition)),
  )
  const visible = giant ? float(1) : frontFacing.select(float(1), inside)
  const close = giant
    ? float(1).sub(smoothstep(0.005, 0.036, length(positionView)))
    : float(0)
  const opacity = base.a
    .add(edge.mul(detail).mul(1.6))
    .add(close.mul(smoothstep(0.02, 0.8, detail)).mul(0.55))
  return vec4(base.rgb, opacity.clamp(0, 1).mul(transmission).mul(visible))
}
