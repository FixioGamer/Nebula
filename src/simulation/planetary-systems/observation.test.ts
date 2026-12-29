import { it, expect } from 'vitest'
import { relativePosition, type Frame, type Metres } from '../physics/frames.ts'
import { observeMoon } from './observation.ts'

const galaxy: Frame = { parent: null, offset: [0, 0, 0] }
const system: Frame = { parent: galaxy, offset: [1e23, -1e22, 1e21] }
const planet: Frame = { parent: system, offset: [1.5e11, 0, 0] }
const at = (offset: Metres): Frame => ({ parent: planet, offset })
it('conserve les petits déplacements entre deux branches d’un même système lointain', () => {
  const observer: Frame = { parent: at([1e6, 0, 0]), offset: [0.125, 0, 0] }
  const target = at([1e6, 0, 0])
  expect(relativePosition(observer, target)).toEqual([-0.125, 0, 0])
  expect(relativePosition(target, observer)).toEqual([0.125, 0, 0])
  expect(relativePosition(observer, observer)).toEqual([0, 0, 0])
  expect(() => relativePosition(observer, { ...galaxy })).toThrow()
})
it('distingue la pleine visibilité, le lever et l’occultation par la planète', () => {
  const eye = at([0, 10, 0])
  const view = (center: Metres) => observeMoon(planet, eye, at(center), 10, 1)
  expect(view([0, 110, 0]).elevation).toBeCloseTo(Math.PI / 2, 10)
  expect(view([0, 110, 0]).visibility).toBe('visible')
  expect(view([100, 10, 0]).visibility).toBe('partial')
  expect(view([0, -90, 0]).visibility).toBe('hidden')
  expect(view([100, 10, 0]).diameter).toBeCloseTo(2 * Math.asin(0.01), 10)
})
it('autorise une lune sous le plan horizontal quand l’altitude dégage la ligne de visée', () => {
  const result = observeMoon(planet, at([0, 12, 0]), at([100, 0, 0]), 10, 1)
  expect(result.height).toBe(2)
  expect(result.elevation).toBeLessThan(0)
  expect(result.visibility).toBe('visible')
  expect(() => observeMoon(planet, at([0, 9, 0]), at([100, 0, 0]), 10, 1)).toThrow()
})
