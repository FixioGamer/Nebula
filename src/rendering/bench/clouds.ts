import { createNoise, createRandom, fbm } from '../../simulation/index.ts'

/** Champ visuel sur la sphère, sans couture de longitude. Les centres des
 * dépressions ne dépendent ni des continents ni de la résolution de la carte. */
export function createCloudCover(seed: string) {
  const noise = createNoise(seed + '/nuages')
  const random = createRandom(seed + '/fronts')
  const systems = Array.from({ length: 10 }, (_, i) => {
    const sign = i % 2 ? 1 : -1
    const latitude = sign * random.range(0.35, 0.96)
    const longitude = (Math.floor(i / 2) + random.next() * 0.6) * ((2 * Math.PI) / 5)
    const radius = random.range(0.28, 0.53)
    return {
      x: Math.cos(latitude) * Math.cos(longitude),
      y: Math.sin(latitude),
      z: Math.cos(latitude) * Math.sin(longitude),
      twist: sign * random.range(2.4, 4.1),
      extent: 1 - Math.cos(radius),
    }
  })

  return (x: number, y: number, z: number) => {
    // Cisaillement des bandes, puis rotation locale autour de chaque centre
    // (formule de Rodrigues). Le bord de chaque tourbillon rejoint le flux.
    const warp = fbm(noise, x * 4, y * 5, z * 4, 4)
    const shear = y * y * 0.85 + warp * 0.18
    let u = x * Math.cos(shear) - z * Math.sin(shear)
    let v = y
    let w = z * Math.cos(shear) + x * Math.sin(shear)
    for (const axis of systems) {
      const dot = axis.x * u + axis.y * v + axis.z * w
      const t = 1 - (1 - dot) / axis.extent
      if (t <= 0) continue
      const angle = axis.twist * t * t
      const c = Math.cos(angle)
      const s = Math.sin(angle)
      const k = dot * (1 - c)
      const a = u * c + (axis.y * w - axis.z * v) * s + axis.x * k
      const b = v * c + (axis.z * u - axis.x * w) * s + axis.y * k
      w = w * c + (axis.x * v - axis.y * u) * s + axis.z * k
      u = a
      v = b
    }
    const front = fbm(noise, u * 4, v * 13 + warp * 0.6, w * 4, 5)
    const detail = fbm(noise, x * 41, y * 54, z * 41, 4)
    const density = Math.max(0, Math.min(1, (front + detail * 0.49 + 0.035) * 2.5))
    return density * density * (3 - 2 * density)
  }
}
