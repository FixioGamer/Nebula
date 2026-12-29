import { describe, expect, it } from 'vitest'
import { ASTRONOMICAL_UNIT, LIGHT_YEAR } from '../physics/units.ts'
import { worldDistance, worldFrames } from './coordinates.ts'

const home = { galaxy: 0, system: 0, planet: 0 }
const at = (galaxy: number, system: number, planet: number) => ({
  galaxy,
  system,
  planet,
})

describe('coordonnées hiérarchiques', () => {
  it('retrouve la même position pour une même graine, sans générer les voisins', () => {
    expect(worldFrames('nébuleuse', at(3, 1000, 2))).toEqual(
      worldFrames('ne\u0301buleuse', at(3, 1000, 2)),
    )
    expect(worldFrames('nébuleuse', at(1, 1, 0)).system.offset).not.toEqual(
      worldFrames('autre', at(1, 1, 0)).system.offset,
    )
  })

  it('donne une distance nulle sur place et la même à l’aller et au retour', () => {
    const far = at(2, 5, 3)
    expect(worldDistance('n', far, far)).toBe(0)
    expect(worldDistance('n', home, far)).toBeCloseTo(worldDistance('n', far, home), -8)
  })

  it('reste précise entre planètes d’un système d’une galaxie lointaine', () => {
    const a = worldFrames('n', at(900, 7, 0)).planet.offset
    const b = worldFrames('n', at(900, 7, 1)).planet.offset
    const local = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
    expect(worldDistance('n', at(900, 7, 0), at(900, 7, 1))).toBe(local)
  })

  it('respecte les échelles : planètes, puis systèmes, puis galaxies', () => {
    const planets = worldDistance('n', home, at(0, 0, 1))
    const systems = worldDistance('n', home, at(0, 1, 0))
    const galaxies = worldDistance('n', home, at(1, 0, 0))
    expect(planets).toBeLessThan(100 * ASTRONOMICAL_UNIT)
    expect(systems).toBeGreaterThan(LIGHT_YEAR)
    expect(systems).toBeLessThan(110_000 * LIGHT_YEAR)
    expect(galaxies).toBeGreaterThan(1_000_000 * LIGHT_YEAR)
  })

  it('éloigne les orbites quand le numéro de planète augmente', () => {
    const radii = Array.from({ length: 10 }, (_, planet) =>
      Math.hypot(...worldFrames('n', at(0, 0, planet)).planet.offset),
    )
    expect(radii).toEqual([...radii].sort((a, b) => a - b))
  })
})
