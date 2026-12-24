import {
  BackSide,
  CustomBlending,
  OneFactor,
  SrcAlphaFactor,
  Vector3,
  ZeroFactor,
} from 'three'
import {
  cameraPosition,
  Discard,
  dot,
  exp,
  float,
  Fn,
  If,
  length,
  Loop,
  max,
  min,
  normalize,
  positionWorld,
  pow,
  sqrt,
  vec3,
  vec4,
} from 'three/tsl'
import { NodeMaterial, type Node } from 'three/webgpu'
import { ATMOSPHERE, SUN_DIRECTION, SUN_INTENSITY } from './atmosphereModel.ts'

/** Lumière ajoutée + arrière-plan atténué par la transmission (canal alpha). */
const atmosphereBlending = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: CustomBlending,
  blendSrc: OneFactor,
  blendDst: SrcAlphaFactor,
  blendSrcAlpha: ZeroFactor,
  blendDstAlpha: OneFactor,
} as const

/** Ciel vu à travers l'atmosphère, écrit avec les nœuds de three.js (TSL). */
export function createTslAtmosphere(steps: number) {
  const sun = vec3(new Vector3(...SUN_DIRECTION).normalize())
  const rayleigh = vec3(...ATMOSPHERE.rayleigh)
  const mie = float(ATMOSPHERE.mie)

  const sphere = (origin: Node<'vec3'>, direction: Node<'vec3'>, radius: number) => {
    const b = dot(origin, direction).toVar()
    const d = b
      .mul(b)
      .sub(dot(origin, origin))
      .add(radius * radius)
      .toVar()
    const s = sqrt(max(d, 0)).toVar()
    return { near: b.negate().sub(s), far: b.negate().add(s), hit: d }
  }

  const shade = Fn(() => {
    const direction = normalize(positionWorld.sub(cameraPosition)).toVar()
    const shell = sphere(cameraPosition, direction, ATMOSPHERE.radius)
    Discard(shell.hit.lessThan(0))
    const start = max(shell.near, 0).toVar()
    const end = shell.far.toVar()
    const ground = sphere(cameraPosition, direction, 1)
    If(ground.hit.greaterThan(0).and(ground.near.greaterThan(0)), () => {
      end.assign(min(end, ground.near))
    })

    const stepSize = end.sub(start).div(steps).toVar()
    const depthR = float(0).toVar()
    const depthM = float(0).toVar()
    const sumR = vec3(0).toVar()
    const sumM = vec3(0).toVar()
    Loop(steps, ({ i }) => {
      const p = cameraPosition
        .add(direction.mul(start.add(float(i).add(0.5).mul(stepSize))))
        .toVar()
      const altitude = length(p).sub(1).toVar()
      const dR = exp(altitude.div(-ATMOSPHERE.rayleighHeight)).mul(stepSize).toVar()
      const dM = exp(altitude.div(-ATMOSPHERE.mieHeight)).mul(stepSize).toVar()
      depthR.addAssign(dR)
      depthM.addAssign(dM)

      const shadow = sphere(p, sun, 1)
      If(shadow.hit.greaterThan(0).and(shadow.near.greaterThan(0)).not(), () => {
        const lightStep = sphere(p, sun, ATMOSPHERE.radius)
          .far.div(ATMOSPHERE.lightSteps)
          .toVar()
        const lightR = float(0).toVar()
        const lightM = float(0).toVar()
        // Boucle imbriquée : son compteur masque celui de la boucle principale.
        Loop(ATMOSPHERE.lightSteps, ({ i: k }) => {
          const q = p.add(sun.mul(float(k).add(0.5).mul(lightStep)))
          const h = max(length(q).sub(1), 0).toVar()
          lightR.addAssign(exp(h.div(-ATMOSPHERE.rayleighHeight)).mul(lightStep))
          lightM.addAssign(exp(h.div(-ATMOSPHERE.mieHeight)).mul(lightStep))
        })
        const through = exp(
          rayleigh
            .mul(depthR.add(lightR))
            .add(vec3(mie.mul(1.1).mul(depthM.add(lightM))))
            .negate(),
        ).toVar()
        sumR.addAssign(through.mul(dR))
        sumM.addAssign(through.mul(dM))
      })
    })

    const mu = dot(direction, sun).toVar()
    const g = ATMOSPHERE.mieDirection
    const squared = mu.mul(mu).add(1)
    const phaseR = squared.mul(0.0596831)
    const phaseM = squared
      .mul(0.1193662 * (1 - g * g))
      .div(pow(mu.mul(-2 * g).add(1 + g * g), 1.5).mul(2 + g * g))
    const light = sumR
      .mul(rayleigh)
      .mul(phaseR)
      .add(sumM.mul(mie).mul(phaseM))
      .mul(SUN_INTENSITY)
    const transmitted = exp(
      rayleigh
        .mul(depthR)
        .add(vec3(mie.mul(depthM)))
        .negate(),
    )
    return vec4(light, dot(transmitted, vec3(1 / 3)))
  })

  const material = new NodeMaterial()
  material.fragmentNode = shade()
  material.side = BackSide
  Object.assign(material, atmosphereBlending)
  return material
}
