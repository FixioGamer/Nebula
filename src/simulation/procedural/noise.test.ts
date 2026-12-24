import { describe, expect, it } from 'vitest'
import { createNoise, fbm } from './noise.ts'

const sample = (seed: string) => {
  const noise = createNoise(seed)
  return Array.from({ length: 50 }, (_, i) => fbm(noise, i * 0.37, i * 0.11, 2.5, 5))
}

describe('bruit procédural', () => {
  it('redonne les mêmes valeurs pour la même graine', () => {
    expect(sample('alpha')).toEqual(sample('alpha'))
  })

  it('change avec la graine et reste borné', () => {
    expect(sample('alpha')).not.toEqual(sample('beta'))
    for (const value of sample('beta')) expect(Math.abs(value)).toBeLessThan(1)
  })
})
