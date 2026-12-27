import { relativePosition, type Frame, type Metres } from '../physics/frames.ts'
import { angularDiameter } from '../physics/laws.ts'
import { satellitePosition, type SatelliteOrbit } from './satellite.ts'
import type { ClockState } from '../time/clock.ts'

export interface Observation {
  readonly height: number
  readonly moon: number
  readonly diameter: number
  readonly elevation: number
  readonly visibility: 'visible' | 'partial' | 'hidden'
}

/** La sphère de référence inclut le sommet des nuages sur les géantes.
 * Angles en radians, sans réfraction ni masque de relief local. */
export function observeMoon(
  planet: Frame,
  observer: Frame,
  moon: Frame,
  referenceRadius: number,
  moonRadius: number,
): Observation {
  const radial = relativePosition(planet, observer)
  const line = relativePosition(observer, moon)
  const range = Math.hypot(...line)
  const distance = Math.hypot(...radial)
  if (!(referenceRadius > 0 && distance >= referenceRadius))
    throw new RangeError('Observateur sous la sphère')
  const sine =
    (line[0] * radial[0] + line[1] * radial[1] + line[2] * radial[2]) / (distance * range)
  const elevation = Math.asin(Math.max(-1, Math.min(1, sine)))
  const dip = Math.acos(referenceRadius / distance)
  const diameter = angularDiameter(moonRadius, range)
  const clearance = elevation + dip
  return {
    height: Math.round(distance - referenceRadius),
    moon: Math.round(range),
    elevation,
    diameter,
    visibility:
      clearance >= diameter / 2
        ? 'visible'
        : clearance <= -diameter / 2
          ? 'hidden'
          : 'partial',
  }
}

export function localObservation(
  orbit: SatelliteOrbit,
  clock: ClockState,
  position: Metres,
  referenceRadius: number,
) {
  const planet: Frame = { parent: null, offset: [0, 0, 0] }
  return observeMoon(
    planet,
    { parent: planet, offset: position },
    { parent: planet, offset: satellitePosition(orbit, clock) },
    referenceRadius,
    orbit.radius,
  )
}
