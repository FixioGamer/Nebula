import { describe, expect, it } from 'vitest'
import { generatePlanetMaps } from './planetMaps.ts'

describe('textures de la planète', () => {
  const maps = generatePlanetMaps('essai', 128)

  it('sont reproductibles et suivent la graine', () => {
    expect(generatePlanetMaps('essai', 128).color).toEqual(maps.color)
    expect(generatePlanetMaps('autre', 128).color).not.toEqual(maps.color)
  })

  it('contiennent océans et terres, avec des normales unitaires', () => {
    let ocean = 0
    for (let i = 0; i < maps.roughness.length; i += 4) {
      if (maps.roughness[i]! < 100) ocean++
      const length = Math.hypot(
        maps.normal[i]! / 127.5 - 1,
        maps.normal[i + 1]! / 127.5 - 1,
        maps.normal[i + 2]! / 127.5 - 1,
      )
      expect(length).toBeCloseTo(1, 1)
    }
    const share = ocean / (maps.width * maps.height)
    expect(share).toBeGreaterThan(0.2)
    expect(share).toBeLessThan(0.9)
  })
})
