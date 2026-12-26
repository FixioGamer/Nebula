import { names } from '../bench/families.ts'
import type { PlanetMaps } from '../bench/planetMaps.ts'
import { SUN } from '../bench/objects.ts'
import type { Selectable } from '../camera/pick.ts'
export const UNIVERSE_OBJECTS: readonly Selectable[] = [
  {
    id: 'planet',
    name: 'Planète rocheuse',
    note: 'Les continents, océans et nuages dépendent de la graine de cet univers. Cette vue ne prédit pas la présence de vie.',
    center: [0, 0, 0],
    radius: 1,
  },
  {
    id: 'star',
    name: 'Étoile de référence',
    note: 'Source lumineuse de la scène. Sa distance est réduite pour le rendu.',
    ...SUN,
  },
]

const percent = new Intl.NumberFormat('fr-FR', {
  style: 'percent',
  maximumFractionDigits: 1,
})
export function describeObjects(
  coverage: PlanetMaps['coverage'] | null,
): readonly Selectable[] {
  if (!coverage) return UNIVERSE_OBJECTS
  const name = names[coverage.family]
  if (coverage.family === 'gas' || coverage.family === 'neptune') {
    return UNIVERSE_OBJECTS.map((object) =>
      object.id === 'planet'
        ? {
            ...object,
            name,
            note: 'Les bandes et les tourbillons sont des couches atmosphériques. Aucun sol accessible. L’approche s’arrête au-dessus des nuages.',
          }
        : object,
    )
  }
  return UNIVERSE_OBJECTS.map((object) =>
    object.id !== 'planet'
      ? object
      : {
          ...object,
          name,
          note: 'Estimations sur la carte entière. Les nuages peuvent recouvrir les terres et les océans. Habitabilité inconnue.',
          facts: [
            { label: 'Océans libres de glace', value: percent.format(coverage.ocean) },
            { label: 'Neige et glace', value: percent.format(coverage.ice) },
            { label: 'Nuages denses', value: percent.format(coverage.clouds) },
          ],
        },
  )
}
