import { useState } from 'react'
import {
  destinations,
  formatLength,
  worldDistance,
  type Destination,
} from '../simulation/index.ts'
import { Window } from './Window.tsx'

interface Props {
  root: string
  current: Destination
  describe: (seed: string) => string
  visit: (world: Destination) => void
  onClose: () => void
}
export function WorldsWindow({ root, current, describe, visit, onClose }: Props) {
  const [galaxy, setGalaxy] = useState(current.galaxy)
  const [system, setSystem] = useState(current.system)
  const worlds = destinations(root, galaxy, system)
  return (
    <Window title="Mondes" onClose={onClose}>
      <p className="muted">
        Aperçus générés par la graine de cet univers. Les adresses servent à retrouver un
        monde. Les positions sont fixes et fictives ; les orbites restent à simuler.
      </p>
      <div className="world-nav">
        <button
          className="secondary"
          disabled={!galaxy}
          aria-label="Galaxie précédente"
          onClick={() => {
            setGalaxy(galaxy - 1)
            setSystem(0)
          }}
        >
          −
        </button>
        <span>Galaxie {galaxy + 1}</span>
        <button
          className="secondary"
          aria-label="Galaxie suivante"
          onClick={() => {
            setGalaxy(galaxy + 1)
            setSystem(0)
          }}
        >
          +
        </button>
        <button
          className="secondary"
          disabled={!system}
          aria-label="Système précédent"
          onClick={() => setSystem(system - 1)}
        >
          −
        </button>
        <span>Système {system + 1}</span>
        <button
          className="secondary"
          aria-label="Système suivant"
          onClick={() => setSystem(system + 1)}
        >
          +
        </button>
      </div>
      <div className="world-list">
        {worlds.map((world) => {
          const active = world.address === current.address
          return (
            <button
              key={world.address}
              className="secondary"
              disabled={active}
              aria-current={active ? 'location' : undefined}
              onClick={() => visit(world)}
            >
              <span>
                Planète {world.planet + 1} · {describe(world.seed)}
              </span>
              <span className="world-distance">
                {active
                  ? 'Ici'
                  : `à ${formatLength(worldDistance(root, current, world))}`}
              </span>
            </button>
          )
        })}
      </div>
    </Window>
  )
}
