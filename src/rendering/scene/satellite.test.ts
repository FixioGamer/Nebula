import { MeshBasicMaterial, Vector3 } from 'three'
import { expect, it } from 'vitest'
import { INITIAL_CLOCK, satelliteOrbit } from '../../simulation/index.ts'
import { generatePlanetMaps } from '../bench/planetMaps.ts'
import { createPlanetScene } from '../bench/planetScene.ts'
import { moonCenter } from './satellite.ts'

it('la lune reste liée à la planète quand le ciel lointain suit la caméra', () => {
  const seed = 'nebula'
  const maps = generatePlanetMaps(seed, 64, undefined, true)
  const orbit = satelliteOrbit(seed, maps.coverage.family)
  const body = createPlanetScene(maps, new MeshBasicMaterial(), seed, 20, {
    seed,
    levels: 1,
    orbit,
  })
  try {
    const center = moonCenter(orbit, INITIAL_CLOCK)
    body.placeMoon(center)
    const moon = body.scene.getObjectByName('satellite')!
    const before = moon.position.clone()
    body.alignSky(new Vector3(3, 0, 1))
    body.alignSky(new Vector3(-3, 0, 1))
    expect(moon.position).toEqual(before)
    expect(before.length()).toBeCloseTo(orbit.distance / orbit.host.radius, 10)
    body.placeMoon(moonCenter(orbit, { ...INITIAL_CLOCK, seconds: orbit.period / 2 }))
    expect(moon.position.distanceTo(before)).toBeCloseTo(2 * before.length(), 10)
  } finally {
    body.dispose()
  }
})
