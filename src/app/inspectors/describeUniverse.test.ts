import { describe, expect, it } from 'vitest'
import { describeUniverse, formatElapsed } from './describeUniverse.ts'

describe('fiche d’un univers', () => {
  it('reprend les données de l’univers', () => {
    const inspection = describeUniverse(
      { id: 'universe:a', name: 'Alpha', seed: 'abc', createdAt: 0 },
      120_000,
      '0 j 00:00:05',
    )
    expect(inspection.name).toBe('Alpha')
    const values = inspection.sections.flatMap((s) => s.properties.map((p) => p.value))
    expect(values).toEqual(expect.arrayContaining(['abc', '2 minutes', 'universe:a']))
  })

  it('exprime les durées, sans valeur négative', () => {
    expect([-5, 60_000, 7_200_000, 259_200_000].map(formatElapsed)).toEqual([
      'moins d’une minute',
      '1 minute',
      '2 heures',
      '3 jours',
    ])
  })
})
