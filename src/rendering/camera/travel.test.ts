import { describe, expect, it } from 'vitest'
import { hitSphere, planTravel, type Viewpoint } from './travel.ts'

const from: Viewpoint = { phi: 1.5, theta: 3, altitude: 8 }
const to: Viewpoint = { phi: 1, theta: -3, altitude: 0.4 }

describe('voyage vers une cible', () => {
  it('part du point de départ et arrive à destination', () => {
    const travel = planTravel(from, to, 1)
    expect(travel.at(0)).toEqual(from)
    const end = travel.at(1)
    expect(end.phi).toBeCloseTo(1, 9)
    expect(end.altitude).toBeCloseTo(0.4, 9)
    expect(Math.sin(end.theta)).toBeCloseTo(Math.sin(-3), 9)
  })

  it('prend le plus court côté et reste au-dessus de la surface', () => {
    const travel = planTravel(from, to, 1)
    for (let t = 0; t <= 1; t += 0.05) {
      expect(travel.at(t).altitude).toBeGreaterThan(0)
      // De 3 à -3 radians : par derrière, pas en faisant tout le tour.
      expect(travel.at(t).theta).toBeGreaterThanOrEqual(3 - 1e-9)
    }
  })

  it('dure entre une et quatre secondes', () => {
    expect(planTravel(from, from, 1).seconds).toBe(1)
    const long = planTravel(from, { phi: 0, theta: 0, altitude: 0.001 }, 1)
    expect(long.seconds).toBe(4)
    expect(long.at(1).phi).toBeGreaterThan(0)
  })
})

describe('visée', () => {
  it('trouve le point de la sphère sous le curseur', () => {
    expect(hitSphere([0, 0, 5], [0, 0, -2], 1)).toEqual([0, 0, 1])
    expect(hitSphere([0, 0, 5], [0, 1, 0], 1)).toBeNull()
    expect(hitSphere([0, 0, 5], [0, 0, 1], 1)).toBeNull()
  })
})
