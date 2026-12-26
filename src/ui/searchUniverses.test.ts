import { describe, expect, it } from 'vitest'
import { searchUniverses } from './searchUniverses.ts'

describe('recherche d’univers', () => {
  const list = [
    { name: 'Andromède', seed: 'abc' },
    { name: 'Orion', seed: 'graine-42' },
  ]

  it('ignore la casse et les accents, et cherche aussi la graine', () => {
    expect(searchUniverses(list, ' ANDROMEDE ')).toEqual([list[0]])
    expect(searchUniverses(list, '42')).toEqual([list[1]])
    expect(searchUniverses(list, '')).toEqual(list)
    expect(searchUniverses(list, 'zzz')).toEqual([])
  })
})
