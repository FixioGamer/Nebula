import type { Selectable } from '../camera/pick.ts'

/** Rayon de l'objet témoin, en unités de scène. */
export const WITNESS_RADIUS = 1.1

export const UNIVERSE_OBJECTS: readonly Selectable[] = [
  {
    id: 'witness',
    name: 'Objet témoin',
    note: 'Il montre que le rendu fonctionne. Ce n’est pas un astre : l’univers n’est pas encore généré.',
    center: [0, 0, 0],
    radius: WITNESS_RADIUS,
  },
]
