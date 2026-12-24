import { describe, expect, it } from 'vitest'
import { createRandom, hashSeed } from './random.ts'

const take = (seed: number | string, count = 5) => {
  const generator = createRandom(seed)
  return Array.from({ length: count }, () => Math.floor(generator.next() * 4294967296))
}

// Calculées avec une implémentation indépendante de Mulberry32 et FNV-1a.
const REFERENCE_NUMBER = [2693262067, 11749833, 2265367787, 4213581821, 4159151403]
const REFERENCE_TEXT = [3164852791, 2657260696, 3902896181, 3171374496, 2872902697]

describe('générateur déterministe', () => {
  it('garde la même suite d’une version à l’autre', () => {
    // Un échec signifie que les univers existants changeraient.
    expect(take(1)).toEqual(REFERENCE_NUMBER)
    expect(take('nébuleuse')).toEqual(REFERENCE_TEXT)
  })

  it('traite pareil les deux écritures d’un même accent', () => {
    expect(hashSeed('é')).toBe(hashSeed('e\u0301'))
    expect(take('alpha')).not.toEqual(take('Alpha'))
  })

  it('respecte les bornes', () => {
    const generator = createRandom('bornes')
    const seen = new Set<number>()
    for (let i = 0; i < 2000; i++) {
      const value = generator.range(-2, 3)
      expect(value).toBeGreaterThanOrEqual(-2)
      expect(value).toBeLessThan(3)
      seen.add(generator.integer(1, 4))
    }
    expect([...seen].sort()).toEqual([1, 2, 3, 4])
  })

  it('suit les lois demandées', () => {
    const generator = createRandom('lois')
    const count = 20_000
    let sum = 0
    let squares = 0
    let heavy = 0
    for (let i = 0; i < count; i++) {
      const value = generator.gaussian()
      sum += value
      squares += value * value
      const choice = generator.weighted([
        ['rare', 1],
        ['jamais', 0],
        ['fréquent', 3],
      ])
      expect(choice).not.toBe('jamais')
      if (choice === 'fréquent') heavy++
    }
    expect(sum / count).toBeCloseTo(0, 1)
    expect(squares / count).toBeCloseTo(1, 1)
    expect(heavy / count).toBeCloseTo(0.75, 1)
  })

  it('refuse un choix impossible', () => {
    const generator = createRandom(0)
    expect(() => generator.pick([])).toThrow(RangeError)
    expect(() => generator.weighted([['a', 0]])).toThrow(RangeError)
    expect(() => generator.weighted([['a', -1]])).toThrow(RangeError)
  })
})
