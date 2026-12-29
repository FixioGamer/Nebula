import { Fragment } from 'react'
import { Window } from './Window.tsx'

/* Doit suivre rendering/camera : orbit.ts, flight.ts, rig.ts et selection.ts. */
const SECTIONS = [
  {
    title: 'Regarder (en orbite)',
    commands: [
      ['Tourner', 'glisser, ou les flèches'],
      ['Zoomer', 'molette, pincement, ou + et −'],
      ['S’approcher d’un lieu', 'double-clic, à répéter pour descendre'],
    ],
  },
  {
    title: 'Sélectionner',
    commands: [
      ['Choisir un objet', 'clic'],
      ['Objet suivant', 'Entrée'],
      ['Annuler', 'Échap, ou un clic dans le vide'],
    ],
  },
  {
    title: 'Vol libre',
    commands: [
      [
        'Cadrer le satellite dans un univers',
        'Voir la lune, de préférence en pause à grande vitesse',
      ],
      ['Avancer, reculer, aller de côté', 'Z Q S D, ou les flèches'],
      [
        'Survoler la surface ou les nuages',
        'Les flèches suivent la courbure à altitude constante, même si tu regardes vers le bas.',
      ],
      ['Monter, descendre', 'Espace, C'],
      ['Accélérer', 'Maj'],
      ['Regarder', 'glisser'],
    ],
  },
  {
    title: 'Manette standard',
    commands: [
      ['Tourner en orbite', 'stick gauche ou droit'],
      ['Avancer et se déplacer en vol', 'stick gauche'],
      ['Regarder en vol', 'stick droit'],
      ['Zoomer en orbite, monter ou descendre en vol', 'gâchettes droite et gauche'],
      ['Accélérer en vol', 'bouton supérieur droit'],
      ['Sélection suivante, annuler', 'bouton du bas, bouton de droite'],
    ],
  },
  {
    title: 'Partout',
    commands: [
      ['Afficher cette aide (univers et banc)', '?'],
      ['Passer d’un bouton à l’autre', 'Tab, Maj et Tab'],
      ['Fermer une fenêtre', 'Échap'],
    ],
  },
] as const

export function CommandsWindow({ onClose }: { readonly onClose: () => void }) {
  return (
    <Window title="Commandes" onClose={onClose}>
      <p className="muted">
        Les touches agissent sur la vue quand aucun bouton n’est sélectionné : cliquez
        d’abord dans la vue. Pour activer une manette standard, appuyer sur un bouton.
      </p>
      {SECTIONS.map(({ title, commands }) => (
        <section key={title} aria-label={title}>
          <h3>{title}</h3>
          <dl className="commands">
            {commands.map(([action, keys]) => (
              <Fragment key={action}>
                <dt>{action}</dt>
                <dd>{keys}</dd>
              </Fragment>
            ))}
          </dl>
        </section>
      ))}
    </Window>
  )
}
