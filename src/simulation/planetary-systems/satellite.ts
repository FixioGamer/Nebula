import { orbitalPeriod } from '../physics/laws.ts'
import { EARTH_REFERENCE } from '../physics/units.ts'
import { createRandom } from '../procedural/random.ts'
import { SECONDS_PER_YEAR, type ClockState } from '../time/clock.ts'

const turn = 2 * Math.PI
type Epoch = Pick<ClockState, 'years' | 'seconds'>

/** Système fictif de démonstration. Les planètes hôtes sont des gabarits en SI. */
export function satelliteOrbit(seed: string, family: string) {
  const rng = createRandom(seed + '/satellite/1')
  const host =
    family === 'gas'
      ? { mass: 1.9e27, radius: 7e7 }
      : family === 'neptune'
        ? { mass: 1e26, radius: 2.5e7 }
        : EARTH_REFERENCE
  const radius = rng.range(0.18, 0.31) * EARTH_REFERENCE.radius
  const mass = ((4 * Math.PI) / 3) * radius ** 3 * rng.range(2600, 3700)
  const distance = host.radius * rng.range(44, 55)
  return {
    host,
    radius,
    mass,
    distance,
    period: orbitalPeriod(distance, host.mass + mass),
    phase: rng.range(0, turn),
    inclination: rng.range(-0.3, 0.3),
    node: rng.range(0, turn),
  }
}
export type SatelliteOrbit = ReturnType<typeof satelliteOrbit>

/** Multiplication modulaire sans perdre les fractions de seconde des dates lointaines. */
function remainder(date: Epoch, period: number) {
  let years = date.years
  let unit = SECONDS_PER_YEAR % period
  let time = date.seconds % period
  while (years >= 1) {
    if (years % 2 === 1) time = (time + unit) % period
    unit = (unit * 2) % period
    years = Math.floor(years / 2)
  }
  return time
}

/** Position relative au centre de l'hôte en mètres, Y nord, X au nœud zéro. */
export function satellitePosition(orbit: SatelliteOrbit, date: Epoch) {
  const angle = orbit.phase + turn * (remainder(date, orbit.period) / orbit.period)
  const x = orbit.distance * Math.cos(angle)
  const along = orbit.distance * Math.sin(angle)
  const z = -along * Math.cos(orbit.inclination)
  const c = Math.cos(orbit.node),
    s = Math.sin(orbit.node)
  return [x * c + z * s, along * Math.sin(orbit.inclination), z * c - x * s] as const
}
