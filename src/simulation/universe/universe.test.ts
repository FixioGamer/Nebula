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
