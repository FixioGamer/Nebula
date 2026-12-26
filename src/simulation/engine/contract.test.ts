import { describe, expect, it, vi } from 'vitest'
import { childAddress } from '../procedural/address.ts'
import {
  ancestorAddress,
  generate,
  generationSignature,
  type Engine,
} from './contract.ts'

const galaxy = childAddress([], 'galaxy', 0)
const system = childAddress(galaxy, 'system', 4)
const planet = childAddress(system, 'planet', 1)
const otherPlanet = childAddress(system, 'planet', 2)

/* Moteurs d'essai : ils éprouvent le contrat, pas une loi physique. */
const draw = vi.fn()
const source: Engine<number> = {
  id: 'essai-source',
  version: 1,
  kinds: ['system'],
  needs: [],
  generate: ({ random }) => {
    draw()
    return random.next()
  },
}
const world: Engine<{ readonly own: number; readonly shared: number }> = {
  id: 'essai-monde',
  version: 2,
  kinds: ['planet'],
  needs: [source],
  generate: ({ address, random, get }) => {
    const parent = ancestorAddress(address, 'system')!
    get(source, parent)
    return { own: random.next(), shared: get(source, parent) }
  },
}

describe('contrat des moteurs', () => {
  it('redonne le même résultat, quel que soit l’ordre des demandes', () => {
    const first = generate(world, 'graine', planet)
    generate(world, 'graine', otherPlanet)
    expect(generate(world, 'graine', planet)).toEqual(first)
    expect(generate(world, 'autre', planet)).not.toEqual(first)
  })

  it('partage ce qui vient du parent et ne le calcule qu’une fois', () => {
    draw.mockClear()
    const a = generate(world, 'graine', planet)
    expect(draw).toHaveBeenCalledTimes(1)
    const b = generate(world, 'graine', otherPlanet)
    expect(b.shared).toBe(a.shared)
    expect(b.own).not.toBe(a.own)
  })

  it('refuse un objet ou une dépendance non prévus', () => {
    expect(() => generate(world, 'graine', system)).toThrow('ne s’applique pas')
    const sneaky: Engine<number> = {
      ...source,
      id: 'essai-indiscret',
      generate: ({ get }) => get(source),
    }
    expect(() => generate(sneaky, 'graine', system)).toThrow('n’a pas déclaré')
  })

  it('signe les versions et refuse les noms en double', () => {
    expect(generationSignature([world])).toBe('hasard@1;essai-monde@2;essai-source@1')
    expect(() => generationSignature([world, { ...source }])).toThrow('Deux moteurs')
  })

  it('retrouve le contenant d’un objet', () => {
    expect(ancestorAddress(planet, 'galaxy')).toEqual(galaxy)
    expect(ancestorAddress(planet, 'universe')).toEqual([])
    expect(ancestorAddress(galaxy, 'planet')).toBeNull()
  })
})
