import { createSurface } from '../textures/procedural.ts'
import { familyOf, giantWeather, type Family } from './families.ts'
import { createNoise, createRandom, fbm } from '../../simulation/index.ts'
import { createCloudCover } from './clouds.ts'
import {
  ENGINE_F0,
  MATERIALS,
  mixMaterials,
  reflectance,
  type SurfaceMaterial,
} from './planetMaterials.ts'

/** Textures d'une planète, en projection équirectangulaire (RGBA). */
export interface PlanetMaps {
  readonly coverage: {
    readonly family: Family
    readonly ocean: number
    readonly ice: number
    readonly clouds: number
  }
  readonly width: number
  readonly height: number
  readonly color: Uint8Array<ArrayBuffer>
  /** Normales exprimées dans le repère de la planète. */
  readonly normal: Uint8Array<ArrayBuffer>
  readonly roughness: Uint8Array<ArrayBuffer>
  /** Réflectance de face, rapportée à celle du moteur. */
  readonly specular: Uint8Array<ArrayBuffer>
  readonly clouds: Uint8Array<ArrayBuffer>
  /** Altitude des terres au-dessus de la mer, pour les ombres du relief. */
  readonly relief: Uint8Array<ArrayBuffer>
}

type Rgb = readonly [number, number, number]

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]

// Teintes sobres, proches de ce qu'on photographie depuis l'orbite (sRGB).
const DEEP: Rgb = [5, 16, 34]
const SHALLOW: Rgb = [22, 72, 81]
const FOREST: Rgb = [34, 48, 26]
const GRASS: Rgb = [82, 86, 50]
const DESERT: Rgb = [156, 128, 90]
const ROCK: Rgb = [98, 86, 74]
const SNOW: Rgb = [226, 230, 236]

/** Altitude représentée par la plus grande valeur de la carte du relief. */
const RELIEF_RANGE = 0.5

export function generatePlanetMaps(
  seed: string,
  width: number,
  onProgress: (fraction: number) => void = () => {},
  varied = false,
): PlanetMaps {
  // Paramètres artistiques de la vue orbitale. Le banc garde sa référence.
  const random = createRandom(seed + '/profil')
  const family = varied ? familyOf(seed) : 'rock'
  const giant =
    family === 'gas' || family === 'neptune'
      ? giantWeather(seed, family === 'neptune')
      : null
  const sea =
    family === 'desert'
      ? -1
      : family === 'ocean'
        ? random.range(0.23, 0.34)
        : varied
          ? random.range(-0.09, 0.16)
          : 0.03
  const warmth =
    family === 'ice'
      ? -1
      : family === 'desert'
        ? 0.45
        : family === 'ocean'
          ? 0.07
          : varied
            ? random.range(-0.28, 0.15)
            : 0
  const moisture =
    family === 'desert'
      ? -0.9
      : family === 'ice'
        ? -0.65
        : varied
          ? random.range(-0.35, 0.22)
          : 0
  let oceanArea = 0,
    iceArea = 0,
    cloudArea = 0,
    area = 0
  const height = width / 2
  const terrain = createNoise(seed)
  const climate = createNoise(`${seed}/climat`)
  const sky = createCloudCover(seed)
  const sand = createSurface(seed, 'sand')
  const iceSheet = createSurface(seed, 'ice')
  const snow = createSurface(seed, 'snow')
  const rock = createSurface(seed, 'rock')
  const soil = createSurface(seed, 'soil')
  const grass = createSurface(seed, 'grass')
  const basalt = createSurface(seed, 'lava')
  const elevation = new Float32Array(width * height)
  const color = new Uint8Array(width * height * 4)
  const normal = new Uint8Array(width * height * 4)
  const roughness = new Uint8Array(width * height * 4)
  const clouds = new Uint8Array(width * height * 4)
  const specular = new Uint8Array(width * height * 4)
  const bumps = new Float32Array(width * height)
  const relief = new Uint8Array(width * height * 4)

  const cosPhi = new Float64Array(width)
  const sinPhi = new Float64Array(width)
  for (let i = 0; i < width; i++) {
    const phi = ((i + 0.5) / width) * Math.PI * 2
    cosPhi[i] = Math.cos(phi)
    sinPhi[i] = Math.sin(phi)
  }
  const thetaOf = (j: number) => Math.PI * (1 - (j + 0.5) / height)

  for (let j = 0; j < height; j++) {
    const theta = thetaOf(j)
    const y = Math.cos(theta)
    const ring = Math.sin(theta)
    for (let i = 0; i < width; i++) {
      // Le bruit est lu sur la sphère : ni couture ni pincement aux pôles.
      const x = -cosPhi[i]! * ring
      const z = sinPhi[i]! * ring
      if (giant) {
        const offset = (j * width + i) * 4
        color.set(giant(x, y, z), offset)
        color[offset + 3] = 255
        roughness.fill(238, offset, offset + 4)
        specular.fill(28, offset, offset + 4)
        const wisps = sky(x, y, z) * 0.32
        clouds.fill(245, offset, offset + 3)
        clouds[offset + 3] = wisps * 240
        area += ring
        continue
      }
      const wx = x + 0.35 * fbm(terrain, x * 2 + 11, y * 2, z * 2, 4)
      const wy = y + 0.35 * fbm(terrain, x * 2, y * 2 + 23, z * 2, 4)
      const wz = z + 0.35 * fbm(terrain, x * 2, y * 2, z * 2 + 37, 4)
      const base = fbm(terrain, wx * 1.7, wy * 1.7, wz * 1.7, 8) - sea
      let ridge = 1 - Math.abs(fbm(terrain, wx * 4 + 5, wy * 4, wz * 4, 6) * 2)
      ridge = ridge * ridge * ridge
      const land = smooth(0.0, 0.16, base)
      const h =
        family === 'desert'
          ? Math.max(0.02, base * 0.25 + ridge * 0.14)
          : base > 0
            ? base * 0.6 + ridge * land * 0.22
            : base
      const index = j * width + i
      elevation[index] = h
      relief.fill(
        Math.min(1, Math.max(0, h) / RELIEF_RANGE) * 255,
        index * 4,
        index * 4 + 4,
      )

      const latitude = Math.abs(y)
      const heat = 1 + warmth - latitude - Math.max(0, h) * 1.4
      const wet = fbm(climate, wx * 3, wy * 3, wz * 3, 6) * 1.6 + 0.5 + moisture
      const grain = fbm(climate, x * 40, y * 40, z * 40, 3)
      let rgb: Rgb
      let matter: SurfaceMaterial
      if (h <= 0) {
        rgb = mix(DEEP, SHALLOW, smooth(-0.045, 0, h))
        // Le vent ride l'eau par endroits : le reflet du soleil n'est pas uniforme.
        const wind = fbm(climate, wx * 9 + 3, wy * 14, wz * 9, 3)
        matter = {
          ...MATERIALS.water,
          roughness: MATERIALS.water.roughness + wind * 0.16,
        }
      } else {
        const dry = smooth(0.55, 0.3, wet) * smooth(0.3, 0.6, heat)
        rgb = mix(GRASS, FOREST, smooth(0.4, 0.65, wet))
        rgb = mix(rgb, DESERT, dry)
        if (family === 'desert')
          rgb = mix([121, 62, 32], [215, 165, 107], smooth(0.15, 0.39, h + grain * 0.12))
        const stony =
          family === 'desert'
            ? smooth(0.32, 0.44, h)
            : smooth(0.1, 0.24, h + grain * 0.08)
        rgb = mix(rgb, ROCK, stony)
        matter = mixMaterials(MATERIALS.grass, MATERIALS.forest, smooth(0.4, 0.65, wet))
        matter = mixMaterials(matter, MATERIALS.sand, dry)
        matter = mixMaterials(matter, MATERIALS.rock, stony)
      }
      // Adoucir la rupture de couleur et de rugosité au rivage. La largeur
      // suit la résolution de la carte, sans déplacer le niveau de la mer.
      const shore = Math.min(0.012, 12 / width)
      if (Math.abs(h) < shore) {
        const beach = smooth(shore, 0, Math.abs(h))
        rgb = mix(rgb, [68, 84, 70], beach)
        matter = mixMaterials(
          matter,
          h <= 0 ? MATERIALS.sand : MATERIALS.water,
          beach * 0.5,
        )
      }
      const ice = family === 'desert' ? 0 : smooth(0.14, 0.02, heat + grain * 0.12)
      rgb = mix(
        rgb,
        family === 'ice'
          ? mix([101, 146, 170], SNOW, smooth(-0.3, 0.14, h + grain * 0.13))
          : SNOW,
        ice,
      )
      matter = mixMaterials(matter, MATERIALS.snow, ice)
      if (varied && (h > 0 || ice > 0)) {
        // Même motif pour la teinte, les petites bosses et la rugosité.
        const layer =
          ice > 0.5
            ? family === 'ice'
              ? iceSheet
              : snow
            : family === 'desert'
              ? h > 0.4
                ? basalt
                : sand
              : h > 0.19
                ? rock
                : wet < 0.28
                  ? sand
                  : wet < 0.48
                    ? soil
                    : grass
        const detail = layer(x * 11, y * 11, z * 11)
        const weight = 0.24 * (h > 0 ? smooth(0, shore, h) : ice)
        rgb = mix(rgb, detail.color, weight)
        matter = {
          ...matter,
          roughness: matter.roughness * (1 - weight) + detail.roughness * weight,
        }
        bumps[index] = detail.height * 0.014 * weight
      }
      if (matter.relief > 0) {
        bumps[index] =
          bumps[index]! + matter.relief * fbm(terrain, x * 70, y * 70, z * 70, 3)
      }
      const shade = 1 + grain * (h > 0 ? 0.35 : 0.04)

      const offset = index * 4
      color[offset] = Math.min(255, rgb[0] * shade)
      color[offset + 1] = Math.min(255, rgb[1] * shade)
      color[offset + 2] = Math.min(255, rgb[2] * shade)
      color[offset + 3] = 255
      roughness.fill(matter.roughness * 255, offset, offset + 4)
      specular.fill((reflectance(matter.ior) / ENGINE_F0) * 255, offset, offset + 4)

      const cover = sky(x, y, z) * Math.min(1, 1 + moisture)
      // En projection équirectangulaire les rangées polaires couvrent moins de surface.
      area += ring
      if (h <= 0) oceanArea += ring * (1 - ice)
      iceArea += ring * ice
      if (cover >= 0.5) cloudArea += ring
      clouds.fill(215 + 40 * cover, offset, offset + 3)
      clouds[offset + 3] = cover * 240
    }
    if (j % 32 === 31) onProgress((j + 1) / height)
  }

  // Normales tirées du relief et des petites bosses ; l'océan reste lisse.
  const at = (i: number, j: number) => {
    const index = Math.min(height - 1, Math.max(0, j)) * width + ((i + width) % width)
    return Math.max(0, elevation[index]!) + bumps[index]!
  }
  const step = Math.PI / height
  for (let j = 0; j < height; j++) {
    const theta = thetaOf(j)
    const ring = Math.sin(theta)
    const cosTheta = Math.cos(theta)
    for (let i = 0; i < width; i++) {
      const east =
        ((at(i + 1, j) - at(i - 1, j)) / (2 * step * Math.max(ring, 0.05))) * 0.06
      const north = ((at(i, j + 1) - at(i, j - 1)) / (2 * step)) * 0.06
      const c = cosPhi[i]!
      const s = sinPhi[i]!
      const nx = -c * ring - (east * s + north * c * cosTheta)
      const ny = cosTheta - north * ring
      const nz = s * ring - (east * c - north * s * cosTheta)
      const length = Math.hypot(nx, ny, nz)
      const offset = (j * width + i) * 4
      normal[offset] = (nx / length) * 127.5 + 127.5
      normal[offset + 1] = (ny / length) * 127.5 + 127.5
      normal[offset + 2] = (nz / length) * 127.5 + 127.5
      normal[offset + 3] = 255
    }
  }
  return {
    coverage: {
      family,
      ocean: oceanArea / area,
      ice: iceArea / area,
      clouds: cloudArea / area,
    },
    width,
    height,
    color,
    normal,
    roughness,
    specular,
    clouds,
    relief,
  }
}
