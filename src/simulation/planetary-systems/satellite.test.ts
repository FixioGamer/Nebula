import { expect, it } from 'vitest'
import { GRAVITATIONAL_CONSTANT } from '../physics/units.ts'
import { SECONDS_PER_YEAR } from '../time/clock.ts'
import { satelliteOrbit, satellitePosition } from './satellite.ts'

const orbit = satelliteOrbit('nébuleuse', 'rock')
const at = (seconds: number, years = 0) => satellitePosition(orbit, { years, seconds })
it('reproduit une orbite par graine et adapte la période à la masse du système', () => {
  expect(orbit).toEqual(satelliteOrbit('ne\u0301buleuse', 'rock'))
  expect(orbit.phase).not.toBe(satelliteOrbit('autre', 'rock').phase)
  for (const family of ['rock', 'gas', 'neptune']) {
    const o = satelliteOrbit('test', family)
    expect(
      (((2 * Math.PI) / o.period) ** 2 * o.distance ** 3) /
        (GRAVITATIONAL_CONSTANT * (o.mass + o.host.mass)),
    ).toBeCloseTo(1, 12)
  }
})
it('revient au point de départ après une révolution et passe à son opposé à mi-parcours', () => {
  const half = at(orbit.period / 2)
  const end = at(orbit.period)
  const start = at(0)
  for (let i = 0; i < 3; i++) {
    expect(half[i]! / orbit.distance).toBeCloseTo(-start[i]! / orbit.distance, 12)
    expect(end[i]! / orbit.distance).toBeCloseTo(start[i]! / orbit.distance, 12)
  }
  expect(Math.hypot(...at(123456))).toBeCloseTo(orbit.distance, 5)
})
it('reste continu au changement d’année et conserve une seconde après dix milliards d’années', () => {
  const t = 1e10
  const a = at(0, t),
    b = at(1, t)
  const chord = Math.hypot(...a.map((v, i) => v - b[i]!))
  expect(chord).toBeCloseTo(2 * orbit.distance * Math.sin(Math.PI / orbit.period), 4)
  const prior = at(SECONDS_PER_YEAR, t - 1)
  expect(Math.hypot(...prior.map((v, i) => v - a[i]!))).toBeLessThan(0.001)
})
