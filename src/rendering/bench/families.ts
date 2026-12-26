import { createNoise, createRandom, fbm } from '../../simulation/index.ts'

const families = ['gas', 'neptune', 'ice', 'ocean', 'rock', 'desert'] as const
export type Family = (typeof families)[number]
export const names: Record<Family, string> = {
  gas: 'Géante gazeuse',
  neptune: 'Géante de glaces',
  ice: 'Monde gelé',
  ocean: 'Monde océan',
  rock: 'Planète rocheuse',
  desert: 'Monde désertique',
}
// Distribution de démonstration, indépendante des tirages de relief et de qualité.
export function familyOf(seed: string) {
  return createRandom(seed + '/famille').pick(families)
}

/** Couche visible des géantes. On échantillonne la sphère, y compris au raccord de longitude. */
export function giantWeather(seed: string, cold: boolean) {
  const random = createRandom(seed + '/jets')
  const noise = createNoise(seed + '/vapeurs')
  const phase = random.range(0, Math.PI * 2)
  const jets = random.range(24, 44)
  const latitude = random.range(-0.49, 0.42)
  const longitude = random.range(-Math.PI, Math.PI)
  const cx = Math.sin(longitude),
    cz = Math.cos(longitude)
  const radius = random.range(0.13, 0.24)
  const dark = cold ? [24, 69, 117] : [122, 74, 45]
  const bright = cold ? [121, 193, 204] : [235, 220, 192]
  return (x: number, y: number, z: number) => {
    const dx = (cz * x - cx * z) / radius
    const dy = ((y - latitude) * 1.8) / radius
    const r = Math.sqrt(dx * dx + dy * dy)
    const storm = cx * x + cz * z > 0 ? Math.exp(-r * r) : 0
    const turbulence = fbm(noise, x * 7, y * 20, z * 7, 5)
    const v = y + 0.026 * turbulence + storm * dx * 0.15
    const filaments = fbm(noise, x * 17, v * 110, z * 17, 4)
    const belt = Math.sin(v * jets + phase) + 0.4 * Math.sin(v * jets * 2.7 + phase)
    const value =
      0.56 + (cold ? 0.12 : 0.24) * belt + filaments * 0.32 + turbulence * 0.22
    const eye = storm * (0.78 + 0.22 * Math.cos(21 * r + filaments * 4))
    const rgb = dark.map((lo, i) => {
      const base = lo + (bright[i]! - lo) * Math.min(1, Math.max(0, value))
      return base * (1 - eye) + (cold ? [10, 36, 72] : [187, 87, 46])[i]! * eye
    })
    return rgb
  }
}
