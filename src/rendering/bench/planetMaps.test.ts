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

describe('aperçu orbital des univers', () => {
  const make = (seed: string, width = 128) =>
    generatePlanetMaps(seed, width, undefined, true)
  it('conserve le profil après réouverture et changement de qualité', () => {
    const a = make('aurore')
    expect(make('aurore').coverage).toEqual(a.coverage)
    expect(make('aurore', 256).coverage.ocean).toBeCloseTo(a.coverage.ocean, 1)
    expect(make('poussière').coverage).not.toEqual(a.coverage)
  })
  it('pondère les nuages par la surface des rangées et sépare mer et glace', () => {
    const a = make('aurore')
    let total = 0,
      clouds = 0
    for (let i = 0; i < a.width * a.height; i++) {
      const w = Math.sin(((Math.floor(i / a.width) + 0.5) * Math.PI) / a.height)
      total += w
      if (a.clouds[i * 4 + 3]! >= 120) clouds += w
    }
    expect(a.coverage.clouds).toBeCloseTo(clouds / total, 6)
    expect(a.coverage.ocean + a.coverage.ice).toBeLessThanOrEqual(1)
  })
})

describe('familles orbitales', () => {
  const make = (seed: string) => generatePlanetMaps(seed, 64, undefined, true)
  it('sépare les bassins des déserts et les océans des glaces', () => {
    expect(make('nebula').coverage).toMatchObject({ family: 'desert', ocean: 0, ice: 0 })
    expect(make('lune').coverage.ocean).toBeGreaterThan(0.8)
    expect(make('poussière').coverage.ice).toBeGreaterThan(0.95)
  })
  it('ne donne aucun relief rocheux aux géantes et varie les bandes', () => {
    const gas = make('delta')
    const cold = make('azur')
    expect(gas.coverage.family).toBe('gas')
    expect(cold.coverage.family).toBe('neptune')
    expect(gas.relief.some(Boolean) || cold.relief.some(Boolean)).toBe(false)
    expect(gas.color).not.toEqual(cold.color)
    expect(make('delta').color).toEqual(gas.color)
  })
})
