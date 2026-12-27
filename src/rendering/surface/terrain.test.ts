import { expect, it } from 'vitest'
import { elevation, march, radius } from './terrain.ts'
it('conserve la même pente en revenant au point de départ', () => {
  const y = elevation(1, 1)
  const [x, z] = march(1, 1, 0, 1, 0, 2)
  expect(z).toBe(-1)
  expect(elevation(x, z)).not.toBe(y)
  expect(elevation(...march(x, z, 0, -1, 0, 2))).toBe(y)
})
it('oriente les pas avec la caméra et limite la promenade', () => {
  expect(march(0, 0, Math.PI / 2, 1, 0, 1)[0]).toBeCloseTo(-1)
  expect(Math.hypot(...march(0, 0, 0, 1, 1, 1))).toBeCloseTo(1)
  expect(Math.hypot(...march(0, 0, 0, 1, 1, 100))).toBeCloseTo(radius)
})
