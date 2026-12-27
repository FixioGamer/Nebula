import {
  convertLength,
  formatLength,
  type SatelliteOrbit,
  type Observation,
} from '../../simulation/index.ts'
import type { Inspection } from '../../ui/Inspector.tsx'
import type { StoredUniverse } from '../universeRepository.ts'

const dateFormat = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'long',
  timeStyle: 'short',
})

const degrees = (angle: number) =>
  ((angle * 180) / Math.PI).toLocaleString('fr-FR', { maximumFractionDigits: 3 }) + '°'
const visibility = {
  visible: 'Disque dégagé',
  partial: 'Disque partiellement masqué',
  hidden: 'Derrière la planète',
}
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
  orbit?: SatelliteOrbit,
  observation?: Observation,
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
      ...(orbit
        ? [
            {
              title: 'Lune fictive · orbite circulaire',
              properties: [
                ...(observation === undefined
                  ? []
                  : [
                      {
                        label: 'Caméra → centre lunaire',
                        value: formatLength(observation.moon),
                      },
                      {
                        label: 'Diamètre apparent',
                        value: degrees(observation.diameter),
                      },
                      {
                        label: 'Hauteur sur le plan horizontal',
                        value: degrees(observation.elevation),
                      },
                      {
                        label: 'Horizon géométrique',
                        value: visibility[observation.visibility],
                      },
                      {
                        label: 'Distance caméra–lune en ua',
                        value:
                          convertLength(observation.moon, 'm', 'au').toLocaleString(
                            'fr-FR',
                            {
                              maximumSignificantDigits: 6,
                            },
                          ) + ' ua',
                      },
                    ]),
                { label: 'Rayon de la lune', value: formatLength(orbit.radius) },
                {
                  label: 'Distance entre les centres',
                  value: formatLength(orbit.distance),
                },
                {
                  label: 'Période orbitale',
                  value:
                    (orbit.period / 86400).toLocaleString('fr-FR', {
                      maximumFractionDigits: 2,
                    }) + ' j',
                },
              ],
            },
          ]
        : []),
      {
        title: 'Sauvegarde',
        properties: [{ label: 'Identifiant', value: universe.id }],
      },
    ],
  }
}
