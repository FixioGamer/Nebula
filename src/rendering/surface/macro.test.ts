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
it('conserve les grains communs à deux champs décalés de quelques millimètres', () => {
  function centre(x: number, z: number) {
    return deposit({ x, z })
      .filter((g) => Math.abs(g.x + x) < 3 && Math.abs(g.z + z) < 3)
      .map((g) =>
        [g.x + x, g.z + z, g.y, g.r, g.angle, g.color, g.variant].map((v) =>
          v.toFixed(7),
        ),
      )
  }
  const first = centre(0, 0)
  expect(first.length).toBeGreaterThan(30)
  expect(centre(-3, 4)).toEqual(first)
})
