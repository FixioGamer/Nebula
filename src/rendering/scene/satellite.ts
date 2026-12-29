import {
  BufferAttribute,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  Vector3,
} from 'three'
import {
  createNoise,
  fbm,
  satellitePosition,
  type ClockState,
  type SatelliteOrbit,
} from '../../simulation/index.ts'

export function moonCenter(orbit: SatelliteOrbit, clock: ClockState) {
  return new Vector3(...satellitePosition(orbit, clock)).divideScalar(orbit.host.radius)
}

/** Albédo fictif sur la sphère. Les phases résultent de l'éclairage de la scène. */
export function createMoon(seed: string, orbit: SatelliteOrbit) {
  const geometry = new SphereGeometry(orbit.radius / orbit.host.radius, 96, 64)
  const points = geometry.getAttribute('position')
  const colors = new Float32Array(points.count * 3)
  const noise = createNoise(seed + '/lune/albédo')
  const p = new Vector3()
  for (let i = 0; i < points.count; i++) {
    p.fromBufferAttribute(points, i).normalize().multiplyScalar(5)
    const n = fbm(noise, p.x, p.y, p.z, 5)
    const a = Math.max(0.04, 0.16 + n * 0.28)
    colors.set([a, a * 0.97, a * 0.91], 3 * i)
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  const moon = new Mesh(
    geometry,
    new MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
  moon.name = 'satellite'
  return moon
}
