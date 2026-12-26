import type { Inspection } from '../../ui/Inspector.tsx'
import type { StoredUniverse } from '../universeRepository.ts'

const dateFormat = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'long',
  timeStyle: 'short',
})

const plural = (count: number, unit: string) => `${count} ${unit}${count > 1 ? 's' : ''}`

/** Durée réelle en clair. Ce n'est pas un temps simulé. */
export function formatElapsed(milliseconds: number): string {
  const minutes = Math.floor(Math.max(0, milliseconds) / 60_000)
  if (minutes < 1) return 'moins d’une minute'
  if (minutes < 60) return plural(minutes, 'minute')
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return plural(hours, 'heure')
  return plural(Math.floor(hours / 24), 'jour')
}

export function describeUniverse(
  universe: StoredUniverse,
  now: number,
  simulatedTime: string,
): Inspection {
  return {
    kind: 'Univers',
    name: universe.name,
    sections: [
      {
        title: 'Identité',
        properties: [
          { label: 'Graine', value: universe.seed },
          { label: 'Créé le', value: dateFormat.format(universe.createdAt) },
          {
            label: 'Temps réel écoulé',
            value: formatElapsed(now - universe.createdAt),
          },
        ],
      },
      {
        title: 'Simulation',
        properties: [
          { label: 'Contenu', value: 'aperçu orbital procédural' },
          { label: 'Temps simulé', value: simulatedTime },
        ],
      },
      {
        title: 'Sauvegarde',
        properties: [{ label: 'Identifiant', value: universe.id }],
      },
    ],
  }
}
