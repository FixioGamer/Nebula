/*
 * Adresse d'un objet dans un univers : galaxie, système, puis étoile ou planète,
 * puis lune. Chaque objet tire son hasard de la graine de l'univers et de son
 * adresse : il se génère seul, à la demande, sans créer ceux qui le précèdent.
 */
import { createWideRandom, hash128, type RandomSource } from './random.ts'

export type CosmicKind = 'galaxy' | 'system' | 'star' | 'planet' | 'moon'

export interface AddressStep {
  readonly kind: CosmicKind
  readonly index: number
}

/** La liste vide désigne l'univers lui-même. */
export type CosmicAddress = readonly AddressStep[]

export const UNIVERSE_ADDRESS: CosmicAddress = []

const CHILDREN: Record<CosmicKind | 'universe', readonly CosmicKind[]> = {
  universe: ['galaxy'],
  galaxy: ['system'],
  system: ['star', 'planet'],
  star: [],
  planet: ['moon'],
  moon: [],
}

const LABELS: Record<CosmicKind, string> = {
  galaxy: 'galaxie',
  system: 'systeme',
  star: 'etoile',
  planet: 'planete',
  moon: 'lune',
}
const KINDS = Object.keys(LABELS) as CosmicKind[]

const validIndex = (index: number) => Number.isSafeInteger(index) && index >= 0

/** Adresse d'un objet contenu dans un autre ; refuse une hiérarchie impossible. */
export function childAddress(
  parent: CosmicAddress,
  kind: CosmicKind,
  index: number,
): CosmicAddress {
  const container = parent.at(-1)?.kind ?? 'universe'
  if (!CHILDREN[container].includes(kind)) {
    throw new RangeError(`Impossible de placer « ${kind} » dans « ${container} ».`)
  }
  if (!validIndex(index)) throw new RangeError('Numéro d’objet invalide.')
  return [...parent, { kind, index }]
}

/** Texte lisible et partageable, par exemple « galaxie-3/systeme-12/planete-2 ». */
export function formatAddress(address: CosmicAddress): string {
  return address.map(({ kind, index }) => `${LABELS[kind]}-${index}`).join('/')
}

/** Relit une adresse ; null si elle est mal formée ou impossible. */
export function parseAddress(text: string): CosmicAddress | null {
  let address: CosmicAddress = UNIVERSE_ADDRESS
  if (text === '') return address
  for (const part of text.split('/')) {
    const match = /^([a-z]+)-(0|[1-9]\d*)$/.exec(part)
    const kind = KINDS.find((candidate) => LABELS[candidate] === match?.[1])
    const index = Number(match?.[2])
    if (!kind || !validIndex(index)) return null
    try {
      address = childAddress(address, kind, index)
    } catch {
      return null
    }
  }
  return address
}

/**
 * Hasard d'un aspect d'un objet (« orbite », « relief »…). Chaque aspect a sa
 * suite : en ajouter un ne change pas les autres.
 */
export function randomAt(
  universeSeed: string,
  address: CosmicAddress,
  aspect: string,
): RandomSource {
  // JSON sépare sans ambiguïté la graine, l'adresse et l'aspect.
  const key = JSON.stringify([
    universeSeed.normalize('NFC'),
    formatAddress(address),
    aspect,
  ])
  return createWideRandom(hash128(key))
}
