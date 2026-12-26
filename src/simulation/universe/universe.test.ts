import { renameUniverse } from './universe.ts'
import { describe, expect, it } from 'vitest'
import { parseUniverse } from './universe.ts'

describe('définition d’un univers', () => {
  const valid = { name: 'Alpha', seed: 'abc', createdAt: 1 }

  it('accepte une définition complète', () => {
    expect(parseUniverse(valid)).toEqual(valid)
  })

  it('refuse les données incomplètes ou fausses', () => {
    for (const value of [
      null,
      1,
      {},
      { ...valid, name: ' ' },
      { ...valid, seed: '' },
      { ...valid, createdAt: Number.NaN },
    ]) {
      expect(parseUniverse(value)).toBeNull()
    }
  })
})

describe('renommage', () => {
  const universe = { name: 'Alpha', seed: 's', createdAt: 5 }

  it('ne change que le nom', () => {
    expect(renameUniverse(universe, '  Bêta ')).toEqual({
      ok: true,
      universe: { ...universe, name: 'Bêta' },
    })
  })

  it('refuse un nom vide ou trop long', () => {
    expect(renameUniverse(universe, '  ').ok).toBe(false)
    expect(renameUniverse(universe, 'a'.repeat(61)).ok).toBe(false)
  })
})
