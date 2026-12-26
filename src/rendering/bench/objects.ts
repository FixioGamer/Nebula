import {
  formatGravity,
  formatLength,
  formatMass,
  formatTemperature,
  SUN_REFERENCE,
  surfaceGravity,
} from '../../simulation/index.ts'
import type { Selectable } from '../camera/pick.ts'
import { SUN_DIRECTION } from '../shaders/atmosphereModel.ts'

/** Demi-diamètre apparent du Soleil vu de la Terre, en radians. */
const SUN_ANGULAR_RADIUS = 0.00465
const SUN_DISTANCE = 100
const length = Math.hypot(...SUN_DIRECTION)

export const SUN = {
  center: [
    (SUN_DIRECTION[0] / length) * SUN_DISTANCE,
    (SUN_DIRECTION[1] / length) * SUN_DISTANCE,
    (SUN_DIRECTION[2] / length) * SUN_DISTANCE,
  ],
  radius: SUN_DISTANCE * SUN_ANGULAR_RADIUS,
} as const

export const BENCH_OBJECTS: readonly Selectable[] = [
  {
    id: 'planet',
    name: 'Planète d’essai',
    note: 'Surface, nuages et atmosphère calculés à partir d’une graine. Ce n’est pas encore un monde simulé.',
    center: [0, 0, 0],
    radius: 1,
  },
  {
    id: 'sun',
    name: 'Soleil',
    facts: [
      { label: 'Rayon réel', value: formatLength(SUN_REFERENCE.radius) },
      { label: 'Masse', value: formatMass(SUN_REFERENCE.mass) },
      { label: 'Surface', value: formatTemperature(SUN_REFERENCE.temperature) },
      {
        label: 'Pesanteur',
        value: formatGravity(surfaceGravity(SUN_REFERENCE.mass, SUN_REFERENCE.radius)),
      },
    ],
    note: 'Il éclaire la planète. Sa taille apparente est celle du Soleil vu de la Terre.',
    ...SUN,
  },
]
