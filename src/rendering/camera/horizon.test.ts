import { Vector3 } from 'three'
import { it, expect } from 'vitest'
import { horizonDip, twilightView } from './horizon.ts'
import { pickObject } from './pick.ts'
import { UNIVERSE_OBJECTS } from '../scene/objects.ts'
import { SUN_DIRECTION } from '../shaders/atmosphereModel.ts'

it('conserve la dépression de l’horizon quand les unités changent', () => {
  expect(horizonDip(1, 0)).toBe(0)
  expect(horizonDip(1, 1)).toBeCloseTo(Math.PI / 3, 10)
  expect(horizonDip(1000, 12)).toBeCloseTo(horizonDip(1, 0.012), 10)
  expect(() => horizonDip(1, -0.01)).toThrow()
})

const sun = new Vector3(...SUN_DIRECTION).normalize()
it('cadre le disque au-dessus des nuages même sur l’axe du Soleil', () => {
  for (const position of [new Vector3(0, 0, 4), sun, sun.clone().negate()]) {
    const { up, orientation } = twilightView(position, sun, 1, 0.012, 0.006)
    const eye = up.clone().multiplyScalar(1.012)
    expect(eye.clone().cross(sun).length()).toBeGreaterThan(1.006)
    expect(eye.dot(sun)).toBeLessThan(0)
    const local = sun.clone().applyQuaternion(orientation.clone().invert())
    expect(local.x).toBeCloseTo(0, 8)
    expect(local.y).toBeGreaterThan(0)
    expect(local.z).toBeLessThan(-0.99)
  }
})
it('conserve la direction de sélection de l’étoile et son occultation', () => {
  const ray = sun.toArray()
  for (const x of [3, 20, 40]) {
    expect(pickObject([x, 0, 0], ray, UNIVERSE_OBJECTS, 0)?.id).toBe('star')
  }
  expect(
    pickObject(sun.clone().multiplyScalar(-3).toArray(), ray, UNIVERSE_OBJECTS, 0)?.id,
  ).toBe('planet')
})
