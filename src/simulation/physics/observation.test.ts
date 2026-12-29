import { it, expect } from 'vitest'
import { angularDiameter, irradiance } from './laws.ts'
import { SUN_REFERENCE as sun, ASTRONOMICAL_UNIT as au } from './units.ts'

it('retrouve le diamètre apparent et le flux solaire de référence à 1 ua', () => {
  expect((angularDiameter(sun.radius, au) * 180) / Math.PI).toBeCloseTo(0.533, 3)
  expect(irradiance(sun.luminosity, au)).toBeCloseTo(1361.2, 0)
})
it('divise le flux par quatre à distance double et refuse la géométrie intérieure', () => {
  expect(irradiance(25, 4)).toBeCloseTo(irradiance(25, 2) / 4)
  expect(() => angularDiameter(2, 1)).toThrow()
  expect(() => irradiance(25, 0)).toThrow()
})
