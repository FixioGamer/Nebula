import { Mesh, MeshBasicMaterial, Points, Texture } from 'three'
import { describe, expect, it } from 'vitest'
import { generatePlanetMaps } from './planetMaps.ts'
import { createPlanetScene } from './planetScene.ts'

describe('scène de la planète', () => {
  it('libère toutes ses géométries, matières et textures', () => {
    const planet = createPlanetScene(
      generatePlanetMaps('essai', 64),
      new MeshBasicMaterial(),
    )
    const resources = new Set<{
      addEventListener(type: 'dispose', listener: () => void): void
    }>()
    planet.scene.traverse((object) => {
      if (!(object instanceof Mesh || object instanceof Points)) return
      const material = object.material as MeshBasicMaterial
      resources.add(object.geometry as Mesh['geometry'])
      resources.add(material)
      for (const value of Object.values(material)) {
        if (value instanceof Texture) resources.add(value)
      }
    })
    let released = 0
    for (const item of resources) item.addEventListener('dispose', () => released++)
    planet.dispose()

    expect(resources.size).toBeGreaterThan(10)
    expect(released).toBe(resources.size)
  })
})
