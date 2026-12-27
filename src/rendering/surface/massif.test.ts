import { it, expect } from 'vitest'
import { decodeHeights, density, visibility } from './massif.ts'
it('reconstitue les altitudes à chaque ligne et refuse les données tronquées', () => {
  expect([...decodeHeights(new Int16Array([500, -17, 900, 23]).buffer, 2)]).toEqual([
    500, 483, 900, 923,
  ])
  expect(() => decodeHeights(new ArrayBuffer(2))).toThrow()
})
it('masque la lumière à l’ouest d’une crête et conserve le versant exposé', () => {
  expect([...visibility(new Float32Array([0, 200, 0, 0]), 2)]).toEqual([0, 1, 1, 1])
})
it('augmente la résolution en onze crans sur un écran HD sans suréchantillonner la 4K', () => {
  for (let i = 1; i <= 10; i++)
    expect(density(i, 1280, 720)).toBeGreaterThan(density(i - 1, 1280, 720))
  expect(density(10, 3840, 2160)).toBe(1)
})
