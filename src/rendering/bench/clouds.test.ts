import { expect, it } from 'vitest'
import { createCloudCover } from './clouds.ts'
import { generatePlanetMaps } from './planetMaps.ts'

it('reproduit les fronts sur les mêmes directions à deux résolutions', () => {
  // Le centre d'un texel de la petite carte correspond au centre du
  // deuxième texel de chaque groupe de trois dans la grande.
  const small = generatePlanetMaps('essai', 32)
  const large = generatePlanetMaps('essai', 96)
  for (let j = 0; j < small.height; j++) {
    for (let i = 0; i < small.width; i++) {
      const alpha = small.clouds[4 * (j * small.width + i) + 3]
      expect(alpha).toBe(large.clouds[4 * ((3 * j + 1) * large.width + 3 * i + 1) + 3])
    }
  }
})

it('varie avec la graine et garde une couverture continue à la couture', () => {
  const cover = createCloudCover('banc-d-essai')
  const other = createCloudCover('autre')
  const values = []
  const differences = []
  for (let i = 0; i < 256; i++) {
    const angle = Math.PI * (i / 256 - 0.5)
    const x = -Math.cos(angle)
    const y = Math.sin(angle)
    expect(cover(x, y, 1e-10)).toBeCloseTo(cover(x, y, -1e-10), 6)
    const alpha = cover(x, y, 0)
    values.push(alpha)
    differences.push(Math.abs(alpha - other(x, y, 0)))
  }
  expect(Math.min(...values)).toBe(0)
  expect(Math.max(...values)).toBeGreaterThan(0.75)
  expect(Math.max(...differences)).toBeGreaterThan(0.5)
})
