import { it, expect } from 'vitest'
import { ASTRONOMICAL_UNIT as AU } from '../physics/units.ts'
import { FIRST_DAY, LAST_DAY, PLANETS, solarOrbit, stepDate } from './solar.ts'

it('borne les positions des huit planètes entre leurs apsides', () => {
  expect(PLANETS).toHaveLength(8)
  for (const p of PLANETS)
    for (const d of [FIRST_DAY, -262974, 10957.5, 20000, LAST_DAY]) {
      const orbit = solarOrbit(p, d)
      const radius = Math.hypot(...orbit.position)
      expect(radius).toBeGreaterThanOrEqual(orbit.perihelion)
      expect(radius).toBeLessThanOrEqual(orbit.aphelion)
      expect(Math.hypot(...orbit.point(0)) / AU).toBeCloseTo(orbit.perihelion / AU, 10)
      expect(Math.hypot(...orbit.point(Math.PI)) / AU).toBeCloseTo(
        orbit.aphelion / AU,
        10,
      )
    }
})
it('oriente le barycentre terrestre au début de J2000 et le retrouve en remontant le temps', () => {
  const d = 10957.5
  const { position } = solarOrbit(PLANETS[2], d)
  expect(position[0] / AU).toBeCloseTo(-0.177, 3)
  expect(position[1] / AU).toBeCloseTo(0.967, 3)
  const later = stepDate(d, 8, 3652.5)
  expect(solarOrbit(PLANETS[2], stepDate(later, 8, -3652.5)).position).toEqual(position)
})
it('ne prolonge pas les orbites hors du domaine de l’atlas', () => {
  expect(stepDate(FIRST_DAY, 1, -1)).toBe(FIRST_DAY)
  expect(stepDate(LAST_DAY, 1, 1)).toBe(LAST_DAY)
  expect(() => solarOrbit(PLANETS[0], NaN)).toThrow()
  expect(() => solarOrbit(PLANETS[7], FIRST_DAY - 1)).toThrow()
})
