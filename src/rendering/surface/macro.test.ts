import { expect, it } from 'vitest'
import { deposit, pixelsPerMillimeter } from './macro.ts'

it('conserve les grains et leurs dimensions en revenant dans la loupe', () => {
  const grains = deposit()
  expect(grains.length).toBeGreaterThan(10000)
  expect(grains.every((g) => g.r >= 0.062 && g.r <= 0.78 && Number.isFinite(g.y))).toBe(
    true,
  )
  expect(deposit().slice(-5)).toEqual(grains.slice(-5))
})
it('adapte la graduation à la fenêtre et au champ de vision', () => {
  expect(pixelsPerMillimeter(560, 33)).toBeCloseTo(56.8, 0)
  expect(pixelsPerMillimeter(560, 6)).toBeGreaterThan(300)
  expect(pixelsPerMillimeter(1120, 33)).toBe(2 * pixelsPerMillimeter(560, 33))
})
