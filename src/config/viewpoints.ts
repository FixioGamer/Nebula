/*
 * Vues fixes du banc : même planète, même place, même rotation. Deux captures
 * prises à des dates différentes se comparent point par point.
 */

export interface Viewpoint {
  readonly id: string
  readonly name: string
  /** Écart avec le Soleil, vu du dessus, en degrés : 0 = Soleil dans le dos. */
  readonly azimuth: number
  /** Distance au centre, en rayons de la planète. */
  readonly distance: number
  /** Ce qu'il faut juger sur cette vue. */
  readonly checks: string
}

export const VIEWPOINTS: readonly Viewpoint[] = [
  {
    id: 'plein-jour',
    name: 'Plein jour',
    azimuth: 20,
    distance: 3.7,
    checks: 'Océan sombre avec un reflet limité, terres peu saturées, nuages variés.',
  },
  {
    id: 'terminateur',
    name: 'Terminateur',
    azimuth: 90,
    distance: 3,
    checks: 'Passage progressif du jour à la nuit, relief visible près de la limite.',
  },
  {
    id: 'croissant',
    name: 'Croissant',
    azimuth: 145,
    distance: 3.5,
    checks: 'Halo bleu fin, pas un anneau posé autour ; nuit noire.',
  },
  {
    id: 'bord',
    name: 'Bord de près',
    azimuth: 55,
    distance: 2.55,
    checks: 'Épaisseur de l’atmosphère au bord, ciel noir.',
  },
  {
    id: 'cotes',
    name: 'Côtes de près',
    azimuth: -34,
    distance: 1.28,
    checks: 'Côtes découpées sans marches d’escalier, transitions sans bandes.',
  },
]

/** Position de la caméra : la direction du Soleil, tournée autour de l'axe vertical. */
export function viewpointPosition(
  sun: readonly [number, number, number],
  view: Pick<Viewpoint, 'azimuth' | 'distance'>,
): [number, number, number] {
  const angle = (view.azimuth * Math.PI) / 180
  const [x, y, z] = sun
  const length = Math.hypot(x, y, z)
  const scale = view.distance / length
  return [
    (x * Math.cos(angle) + z * Math.sin(angle)) * scale,
    y * scale,
    (z * Math.cos(angle) - x * Math.sin(angle)) * scale,
  ]
}
