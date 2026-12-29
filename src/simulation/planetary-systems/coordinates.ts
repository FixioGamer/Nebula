/*
 * Coordonnées hiérarchiques : univers → galaxie → système → planète.
 * Chaque position est exprimée dans le repère de son parent, en mètres, et se
 * calcule seule à partir de la graine et de l'adresse.
 *
 * Positions de démonstration, fixes dans le temps : elles ne simulent ni la
 * formation des galaxies ni le mouvement des étoiles ou des planètes.
 */
import { relativePosition, type Frame, type Metres } from '../physics/frames.ts'
import { ASTRONOMICAL_UNIT, LIGHT_YEAR } from '../physics/units.ts'
import {
  childAddress,
  randomAt,
  UNIVERSE_ADDRESS,
  type CosmicAddress,
} from '../procedural/address.ts'

/** Écart type entre galaxies voisines, en ordre de grandeur. */
const GALAXY_SPACING = 4_000_000 * LIGHT_YEAR
const DISC_RADIUS = 50_000 * LIGHT_YEAR
const DISC_HALF_THICKNESS = 500 * LIGHT_YEAR

const turn = 2 * Math.PI
const root: Frame = { parent: null, offset: [0, 0, 0] }

/** La galaxie 0 est à l'origine ; les suivantes remplissent un volume croissant. */
function galaxyOffset(seed: string, address: CosmicAddress, index: number): Metres {
  if (index === 0) return [0, 0, 0]
  const rng = randomAt(seed, address, 'position-v1')
  const distance = GALAXY_SPACING * Math.cbrt(index) * rng.range(0.8, 1.2)
  const height = rng.range(-1, 1)
  const angle = rng.range(0, turn)
  const flat = Math.sqrt(1 - height * height)
  return [
    distance * flat * Math.cos(angle),
    distance * height,
    distance * flat * Math.sin(angle),
  ]
}

/** Position dans un disque plat, uniforme en surface. Y est la normale. */
function systemOffset(seed: string, address: CosmicAddress): Metres {
  const rng = randomAt(seed, address, 'position-v1')
  const radius = DISC_RADIUS * Math.sqrt(rng.next())
  const angle = rng.range(0, turn)
  return [
    radius * Math.cos(angle),
    DISC_HALF_THICKNESS * rng.range(-1, 1),
    radius * Math.sin(angle),
  ]
}

/** Les rayons croissent avec le numéro : chaque orbite reste dans sa bande. */
function planetOffset(seed: string, address: CosmicAddress, index: number): Metres {
  const rng = randomAt(seed, address, 'position-v1')
  const radius = 0.4 * ASTRONOMICAL_UNIT * 1.7 ** (index + rng.range(-0.2, 0.2))
  const angle = rng.range(0, turn)
  return [radius * Math.cos(angle), 0, radius * Math.sin(angle)]
}

export interface WorldIndex {
  readonly galaxy: number
  readonly system: number
  readonly planet: number
}

export function worldFrames(seed: string, { galaxy, system, planet }: WorldIndex) {
  const galaxyAddress = childAddress(UNIVERSE_ADDRESS, 'galaxy', galaxy)
  const systemAddress = childAddress(galaxyAddress, 'system', system)
  const planetAddress = childAddress(systemAddress, 'planet', planet)
  const galaxyFrame: Frame = {
    parent: root,
    offset: galaxyOffset(seed, galaxyAddress, galaxy),
  }
  const systemFrame: Frame = {
    parent: galaxyFrame,
    offset: systemOffset(seed, systemAddress),
  }
  return {
    galaxy: galaxyFrame,
    system: systemFrame,
    planet: {
      parent: systemFrame,
      offset: planetOffset(seed, planetAddress, planet),
    } satisfies Frame,
  }
}

/** Distance en mètres entre les centres de deux mondes d'un même univers. */
export function worldDistance(seed: string, from: WorldIndex, to: WorldIndex): number {
  const a = worldFrames(seed, from)
  const b = worldFrames(seed, to)
  // Des parents identiques sont partagés par référence pour que leurs
  // translations s'annulent exactement, sans erreur d'arrondi.
  let parent = b.planet.parent
  if (from.galaxy === to.galaxy) {
    parent =
      from.system === to.system ? a.system : { parent: a.galaxy, offset: b.system.offset }
  }
  return Math.hypot(...relativePosition(a.planet, { parent, offset: b.planet.offset }))
}
