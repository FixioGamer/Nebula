import { describe, expect, it } from 'vitest'
import { createUniverse, NAME_MAX_LENGTH } from './universe.ts'

describe('création d’un univers', () => {
  it('nettoie les espaces et date l’univers', () => {
    expect(createUniverse({ name: ' Alpha ', seed: ' 42 ' }, 5)).toEqual({
      ok: true,
      universe: { name: 'Alpha', seed: '42', createdAt: 5 },
    })
  })

  it('signale les champs vides ou trop longs', () => {
    const empty = createUniverse({ name: ' ', seed: '' }, 0)
    expect(empty.ok ? [] : Object.keys(empty.errors)).toEqual(['name', 'seed'])
    const long = createUniverse({ name: 'a'.repeat(NAME_MAX_LENGTH + 1), seed: 's' }, 0)
    expect(long.ok ? [] : Object.keys(long.errors)).toEqual(['name'])
  })
})
