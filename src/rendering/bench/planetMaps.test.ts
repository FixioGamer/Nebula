import { describe, expect, it } from 'vitest'
import { generatePlanetMaps } from './planetMaps.ts'
import { ENGINE_F0, MATERIALS, reflectance } from './planetMaterials.ts'

describe('textures de la planète', () => {
  const maps = generatePlanetMaps('essai', 128)

  it('sont reproductibles et suivent la graine', () => {
    expect(generatePlanetMaps('essai', 128).color).toEqual(maps.color)
    expect(generatePlanetMaps('autre', 128).color).not.toEqual(maps.color)
  })

  it('contiennent océans et terres, avec des normales unitaires', () => {
    let ocean = 0
    const water = Math.floor((reflectance(MATERIALS.water.ior) / ENGINE_F0) * 255)
    for (let i = 0; i < maps.roughness.length; i += 4) {
      // Seule l'eau liquide a cette réflectance et aussi peu de rugosité.
      if (maps.specular[i] === water && maps.roughness[i]! < 140) ocean++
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

describe('matières', () => {
  it('tirent leur réflectance de l’indice de réfraction', () => {
    expect(reflectance(MATERIALS.water.ior)).toBeCloseTo(0.02, 3)
    expect(reflectance(MATERIALS.rock.ior)).toBeCloseTo(ENGINE_F0, 5)
    for (const { ior, roughness } of Object.values(MATERIALS)) {
      expect(reflectance(ior)).toBeLessThanOrEqual(ENGINE_F0 + 1e-9)
      expect(roughness).toBeGreaterThan(0)
      expect(roughness).toBeLessThanOrEqual(1)
    }
  })
})

describe('carte du relief', () => {
  it('vaut zéro sur la mer et monte sur les terres', () => {
    const maps = generatePlanetMaps('essai', 128)
    const water = Math.floor((reflectance(MATERIALS.water.ior) / ENGINE_F0) * 255)
    let highest = 0
    for (let i = 0; i < maps.relief.length; i += 4) {
      if (maps.specular[i] === water && maps.roughness[i]! < 140) {
        expect(maps.relief[i]).toBe(0)
      }
      highest = Math.max(highest, maps.relief[i]!)
    }
    expect(highest).toBeGreaterThan(50)
  })
})
