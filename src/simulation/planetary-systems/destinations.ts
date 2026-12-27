import {
  childAddress,
  formatAddress,
  randomAt,
  UNIVERSE_ADDRESS,
} from '../procedural/address.ts'

/** Adresses de navigation provisoires. Ne pas déduire d'orbite de leur ordre. */
export function destinations(root: string, galaxy: number, system: number) {
  const group = childAddress(UNIVERSE_ADDRESS, 'galaxy', galaxy)
  const parent = childAddress(group, 'system', system)
  const count = randomAt(root, parent, 'aperçu/nombre-v1').integer(4, 10)
  return Array.from({ length: count }, (_, planet) => {
    const address = childAddress(parent, 'planet', planet)
    // Compatibilité avec les univers déjà enregistrés.
    const seed =
      galaxy === 0 && system === 0 && planet === 0
        ? root
        : JSON.stringify([root.normalize('NFC'), formatAddress(address), 'aperçu-v1'])
    return { galaxy, system, planet, seed, address: formatAddress(address) }
  })
}
export type Destination = ReturnType<typeof destinations>[number]
