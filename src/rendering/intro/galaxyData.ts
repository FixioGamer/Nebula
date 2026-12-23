/*
 * Nuages de points d'une spirale barrée inspirée de la Voie lactée.
 * C'est un décor d'introduction, pas une donnée de la simulation.
 */
export const GALAXY_RADIUS = 6

const BAR_ANGLE = 0.45
const BAR_RADIUS = 1.5
const WINDING = 2.6

export interface PointCloud {
  readonly positions: Float32Array
  readonly colors: Float32Array
  readonly sizes: Float32Array
}

export interface GalaxyData {
  readonly stars: PointCloud
  readonly glow: PointCloud
  readonly dust: PointCloud
}

type Random = () => number
type Rgb = readonly [number, number, number]

/** Générateur pseudo-aléatoire : la même graine donne la même image. */
function createRandom(seed: number): Random {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussian(random: Random) {
  return Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
}

function createCloud(count: number) {
  return {
    positions: new Float32Array(count * 3),
    colors: new Float32Array(count * 3),
    sizes: new Float32Array(count),
  }
}

function setPoint(
  cloud: PointCloud,
  index: number,
  [x, y, z]: Rgb,
  color: Rgb,
  size: number,
) {
  cloud.positions.set([x, y, z], index * 3)
  cloud.colors.set(color, index * 3)
  cloud.sizes[index] = size
}

/** Position sur un des bras. Les deux premiers, partant de la barre, sont les plus denses. */
function armPoint(random: Random, spread: number, offset = 0) {
  const major = random() < 0.68
  const arm = (random() < 0.5 ? 0 : Math.PI) + (major ? 0 : Math.PI / 2)
  const radius =
    BAR_RADIUS * 0.9 + Math.pow(random(), 1.25) * (GALAXY_RADIUS - BAR_RADIUS)
  const wobble = 0.16 * Math.sin(radius * 3.1 + arm * 2)
  const angle =
    BAR_ANGLE + arm + wobble + WINDING * Math.log(radius / BAR_RADIUS) + offset
  // Irrégularités : les bras réels ne sont pas des courbes parfaites.
  const scatter = spread * (0.5 + radius / GALAXY_RADIUS)
  const position: Rgb = [
    Math.cos(angle) * radius + gaussian(random) * scatter,
    gaussian(random) * 0.07,
    Math.sin(angle) * radius + gaussian(random) * scatter,
  ]
  return { position, radius }
}

function barPoint(random: Random): Rgb {
  const along = gaussian(random) * 0.7
  const across = gaussian(random) * 0.28
  const cos = Math.cos(BAR_ANGLE)
  const sin = Math.sin(BAR_ANGLE)
  return [
    along * cos - across * sin,
    gaussian(random) * 0.2 * Math.exp(-Math.abs(along)),
    along * sin + across * cos,
  ]
}

export function generateGalaxy(starCount: number, seed = 2026): GalaxyData {
  const steps = galaxySteps(starCount, seed)
  let step = steps.next()
  while (!step.done) step = steps.next()
  return step.value
}

/**
 * Même calcul, découpé en tranches : chaque valeur produite est la part des points
 * réellement créés (de 0 à 1), pour afficher une progression sans bloquer l'écran.
 */
export function* galaxySteps(
  starCount: number,
  seed = 2026,
): Generator<number, GalaxyData> {
  const glowCount = Math.round(starCount / 40)
  const dustCount = Math.round(starCount / 25)
  const total = starCount + glowCount + dustCount
  const slice = Math.max(1, Math.ceil(total / 25))
  const random = createRandom(seed)
  const stars = createCloud(starCount)
  for (let i = 0; i < starCount; i++) {
    if (i > 0 && i % slice === 0) yield i / total
    const kind = random()
    const light = 0.45 + random() * 0.55
    const tint = (r: number, g: number, b: number): Rgb => [
      r * light,
      g * light,
      b * light,
    ]
    const size = 0.018 + Math.pow(random(), 6) * 0.07
    if (kind < 0.2) {
      setPoint(stars, i, barPoint(random), tint(1, 0.82, 0.56), size)
    } else if (kind < 0.7) {
      const { position, radius } = armPoint(random, 0.34)
      const color =
        radius < 2.4 || random() < 0.3 ? tint(1, 0.9, 0.78) : tint(0.6, 0.75, 1)
      setPoint(stars, i, position, color, size)
    } else if (kind < 0.715) {
      // Pouponnières d'étoiles : hydrogène ionisé, rose.
      setPoint(stars, i, armPoint(random, 0.09).position, tint(1, 0.38, 0.56), 0.075)
    } else {
      // Disque diffus entre les bras.
      const radius = -Math.log(1 - random() * 0.95) * 1.9
      const angle = random() * Math.PI * 2
      const position: Rgb = [
        Math.cos(angle) * radius,
        gaussian(random) * 0.09,
        Math.sin(angle) * radius,
      ]
      setPoint(stars, i, position, tint(0.66, 0.66, 0.82), size * 0.8)
    }
  }

  yield starCount / total

  const glow = createCloud(glowCount)
  for (let i = 0; i < glowCount; i++) {
    if (random() < 0.25) {
      setPoint(glow, i, barPoint(random), [1, 0.7, 0.4], 0.8)
    } else {
      setPoint(glow, i, armPoint(random, 0.3).position, [0.3, 0.42, 0.9], 1.1)
    }
  }

  yield (starCount + glowCount) / total

  const dust = createCloud(dustCount)
  for (let i = 0; i < dustCount; i++) {
    // Les bandes de poussière longent le bord intérieur des bras.
    const { position, radius } = armPoint(random, 0.2, 0.3)
    // Grains très fins près du cœur, pour ne pas y faire de taches.
    const fade = Math.min(1, Math.max(0.05, (radius - 1.8) / 1.5))
    setPoint(dust, i, position, [0.05, 0.03, 0.06], (0.05 + random() * 0.13) * fade)
  }

  yield 1
  return { stars, glow, dust }
}

/** Étoiles lointaines, immobiles, tout autour de la scène. */
export function generateBackdrop(count: number, seed = 7): PointCloud {
  const random = createRandom(seed)
  const cloud = createCloud(count)
  for (let i = 0; i < count; i++) {
    const height = random() * 2 - 1
    const angle = random() * Math.PI * 2
    const ring = Math.sqrt(1 - height * height) * 60
    const light = 0.25 + random() * 0.6
    setPoint(
      cloud,
      i,
      [Math.cos(angle) * ring, height * 60, Math.sin(angle) * ring],
      [light * 0.85, light * 0.9, light],
      0.08 + Math.pow(random(), 8) * 0.3,
    )
  }
  return cloud
}
