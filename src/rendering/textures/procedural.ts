import { createNoise, createRandom, fbm } from '../../simulation/index.ts'
import type { SURFACES } from './library.ts'

type Surface = (typeof SURFACES)[number]['id']
type Pigment = readonly [number, number, number]

/** Paramètres artistiques, sans unité physique. Les coordonnées sont celles du
 * monde : deux tuiles adjacentes évaluent le même matériau sur leur frontière. */
export function createSurface(seed: string, id: Surface) {
  const key = seed + '/matière/' + id
  const noise = createNoise(key)
  const random = createRandom(key)
  const angle = random.range(0, Math.PI * 2)
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const tint = random.range(0.9, 1.08)
  const palettes: Record<Surface, readonly [Pigment, Pigment, number]> = {
    rock: [[58, 53, 51], [158, 141, 118], 0.84],
    sand: [[139, 84, 48], [226, 189, 129], 0.76],
    soil: [[48, 34, 26], [135, 103, 71], 0.89],
    ice: [[51, 104, 144], [191, 222, 230], 0.28],
    snow: [[181, 201, 218], [255, 255, 255], 0.68],
    lava: [[21, 20, 20], [94, 82, 73], 0.94],
    grass: [[33, 48, 21], [128, 126, 60], 0.83],
  }
  const [a, b, roughness] = palettes[id]
  return (x: number, y: number, z: number) => {
    const u = c * x + s * z,
      v = c * z - s * x
    const bed = fbm(noise, u, y, v, 4)
    const grain = noise(19 * u, 19 * y, 19 * v)
    const vein = Math.abs(noise(u * 3 + bed, y * 3, v * 3 + bed))
    let height: number
    switch (id) {
      case 'sand':
        height = 0.16 * Math.sin(u * 19 + 2 * y + bed * 7) + 0.4 * bed + 0.07 * grain
        break
      case 'rock':
        height = 0.8 * bed + 0.23 * Math.sin(y * 12 + bed * 9) + grain * 0.15
        break
      case 'soil':
        height = bed + 0.28 * grain
        break
      case 'grass':
        height = bed + 0.35 * noise(u * 24, y * 3, v * 24)
        break
      case 'ice':
        height = 0.45 * bed - 0.42 * Math.exp(-vein * 42)
        break
      case 'snow':
        height = 0.5 * fbm(noise, u * 0.6, y, v * 2.7, 3) + grain * 0.06
        break
      case 'lava':
        height = 0.5 * bed + grain * 0.24 - 0.38 * Math.exp(-vein * 16)
        break
    }
    const t = Math.min(1, Math.max(0, 0.5 + height))
    const channel = (i: number) => Math.min(255, (a[i]! + (b[i]! - a[i]!) * t) * tint)
    return {
      color: [channel(0), channel(1), channel(2)] as const,
      height,
      roughness: Math.max(0.1, Math.min(1, roughness + 0.16 * height)),
    }
  }
}
