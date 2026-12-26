/*
 * Le contrat de tous les moteurs de génération (étoiles, planètes,
 * atmosphères…). Un moteur calcule un aspect d'un objet à partir de la graine,
 * de son adresse et, s'il les déclare, des résultats d'autres moteurs.
 */
import {
  formatAddress,
  randomAt,
  type CosmicAddress,
  type CosmicKind,
} from '../procedural/address.ts'
import { RANDOM_VERSION, type RandomSource } from '../procedural/random.ts'

/** Un résultat est une donnée simple : copiable, envoyable à un Web Worker. */
export type Data =
  string | number | boolean | null | readonly Data[] | { readonly [key: string]: Data }

export type ObjectKind = CosmicKind | 'universe'

export interface EngineContext {
  readonly address: CosmicAddress
  /** Hasard propre à ce moteur et à cet objet. */
  readonly random: RandomSource
  /**
   * Résultat d'un moteur déclaré dans `needs`, pour cet objet ou un autre
   * (la planète demande son étoile). Calculé une seule fois par génération.
   */
  readonly get: <T extends Data>(engine: Engine<T>, address?: CosmicAddress) => T
}

export interface Engine<T extends Data = Data> {
  /** Nom stable : en changer change les mondes produits. */
  readonly id: string
  /** À augmenter quand les résultats changent. */
  readonly version: number
  /** Objets auxquels le moteur s'applique. */
  readonly kinds: readonly ObjectKind[]
  /** Les moteurs existent avant d'être cités : une boucle est impossible. */
  readonly needs: readonly Engine[]
  readonly generate: (context: EngineContext) => T
}

export const kindOf = (address: CosmicAddress): ObjectKind =>
  address.at(-1)?.kind ?? 'universe'

/** L'adresse du contenant de ce type, ou de l'objet lui-même ; null sinon. */
export function ancestorAddress(
  address: CosmicAddress,
  kind: ObjectKind,
): CosmicAddress | null {
  if (kind === 'universe') return []
  const index = address.findIndex((step) => step.kind === kind)
  return index < 0 ? null : address.slice(0, index + 1)
}

/** Calcule un aspect d'un objet, avec ce dont il dépend et rien d'autre. */
export function generate<T extends Data>(
  engine: Engine<T>,
  universeSeed: string,
  address: CosmicAddress,
): T {
  const done = new Map<string, Data>()

  const run = <R extends Data>(current: Engine<R>, at: CosmicAddress): R => {
    const key = `${current.id}|${formatAddress(at)}`
    if (done.has(key)) return done.get(key) as R
    if (!current.kinds.includes(kindOf(at))) {
      throw new RangeError(
        `Le moteur « ${current.id} » ne s’applique pas à « ${kindOf(at)} ».`,
      )
    }
    const result = current.generate({
      address: at,
      random: randomAt(universeSeed, at, current.id),
      get: (needed, other = at) => {
        if (!current.needs.includes(needed)) {
          throw new Error(`Le moteur « ${current.id} » n’a pas déclaré « ${needed.id} ».`)
        }
        return run(needed, other)
      },
    })
    done.set(key, result)
    return result
  }

  return run(engine, address)
}

/**
 * Empreinte des versions dont dépendent des résultats : si elle change, un
 * univers enregistré ne redonnera plus les mêmes mondes.
 */
export function generationSignature(engines: readonly Engine[]): string {
  const found = new Map<string, Engine>()
  const visit = (engine: Engine) => {
    const known = found.get(engine.id)
    if (known === engine) return
    if (known) throw new Error(`Deux moteurs portent le nom « ${engine.id} ».`)
    found.set(engine.id, engine)
    engine.needs.forEach(visit)
  }
  engines.forEach(visit)
  const parts = [...found.values()].map(({ id, version }) => `${id}@${version}`)
  return [`hasard@${RANDOM_VERSION}`, ...parts.sort()].join(';')
}
