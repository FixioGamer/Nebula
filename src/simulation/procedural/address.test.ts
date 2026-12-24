import { describe, expect, it } from 'vitest'
import {
  childAddress,
  formatAddress,
  parseAddress,
  randomAt,
  UNIVERSE_ADDRESS,
  type CosmicAddress,
} from './address.ts'

const galaxy = childAddress(UNIVERSE_ADDRESS, 'galaxy', 3)
const system = childAddress(galaxy, 'system', 12)
const planet = childAddress(system, 'planet', 2)

const draw = (seed: string, address: CosmicAddress, aspect = 'relief') => {
  const random = randomAt(seed, address, aspect)
  return Array.from({ length: 4 }, () => Math.floor(random.next() * 4294967296))
}

// Calculée avec une implémentation indépendante de cyrb128 et SFC32.
const REFERENCE = [4285877790, 3888004550, 3198741160, 2646739855]

describe('adresses cosmiques', () => {
  it('s’écrivent et se relisent', () => {
    const moon = childAddress(planet, 'moon', 0)
    expect(formatAddress(moon)).toBe('galaxie-3/systeme-12/planete-2/lune-0')
    expect(parseAddress(formatAddress(moon))).toEqual(moon)
    expect(parseAddress('')).toEqual(UNIVERSE_ADDRESS)
  })

  it('refusent une hiérarchie ou un numéro impossible', () => {
    expect(() => childAddress(galaxy, 'moon', 0)).toThrow(RangeError)
    expect(() => childAddress(galaxy, 'system', -1)).toThrow(RangeError)
    expect(() => childAddress(galaxy, 'system', 1.5)).toThrow(RangeError)
    for (const text of ['planete-1', 'galaxie-01', 'galaxie-1/', 'comete-1']) {
      expect(parseAddress(text)).toBeNull()
    }
  })
})

describe('graines hiérarchiques', () => {
  it('gardent les mêmes mondes d’une version à l’autre', () => {
    // Un échec signifie que les univers existants changeraient.
    expect(draw('graine', planet)).toEqual(REFERENCE)
  })

  it('séparent univers, objets et aspects', () => {
    const reference = draw('graine', planet)
    expect(draw('graine', planet)).toEqual(reference)
    expect(draw('autre', planet)).not.toEqual(reference)
    expect(draw('graine', childAddress(system, 'planet', 3))).not.toEqual(reference)
    expect(draw('graine', childAddress(system, 'star', 2))).not.toEqual(reference)
    expect(draw('graine', planet, 'orbite')).not.toEqual(reference)
  })

  it('ne confondent pas la graine et l’adresse', () => {
    expect(draw('a","b', UNIVERSE_ADDRESS, 'c')).not.toEqual(
      draw('a', UNIVERSE_ADDRESS, 'b","c'),
    )
  })

  it('donnent un monde distinct à chacun de 100 000 voisins', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 100_000; i++) {
      const random = randomAt('graine', childAddress(galaxy, 'system', i), 'x')
      seen.add(`${random.next()}:${random.next()}`)
    }
    expect(seen.size).toBe(100_000)
  })
})
