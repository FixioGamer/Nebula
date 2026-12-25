import { describe, expect, it } from 'vitest'
import { easeVelocity, flightDirection, flyStep, type Vec3 } from './flight.ts'
import type { ZoomRange } from './zoom.ts'

const range: ZoomRange = { surfaceRadius: 1, minAltitude: 0.1, maxAltitude: 20 }

describe('vol libre', () => {
  it('combine les touches sans aller plus vite en diagonale', () => {
    expect(flightDirection(['KeyW'])).toEqual([0, 0, -1])
    expect(Math.hypot(...flightDirection(['KeyW', 'KeyD'])!)).toBeCloseTo(1, 9)
    expect(flightDirection(['KeyW', 'KeyS'])).toBeNull()
    expect(flightDirection(['KeyP'])).toBeNull()
  })

  it('va plus vite loin de l’objet, et avec l’accélération', () => {
    const near = flyStep([0, 0, 1.5], [1, 0, 0], 0.1, false, range)[0]
    const far = flyStep([0, 0, 11], [1, 0, 0], 0.1, false, range)[0]
    const boosted = flyStep([0, 0, 11], [1, 0, 0], 0.1, true, range)[0]
    expect(far).toBeGreaterThan(near)
    expect(boosted).toBeGreaterThan(far)
  })

  it('ne traverse pas l’objet et ne sort pas de la limite', () => {
    let position: Vec3 = [0, 0, 5]
    for (let i = 0; i < 100; i++) {
      position = flyStep(position, [0, 0, -1], 0.5, true, range)
      expect(Math.hypot(...position)).toBeGreaterThanOrEqual(1.1 - 1e-9)
    }
    for (let i = 0; i < 100; i++) {
      position = flyStep(position, [0, 0, 1], 0.5, true, range)
    }
    expect(Math.hypot(...position)).toBeCloseTo(21, 6)
  })
})

describe('inertie', () => {
  it('démarre et s’arrête en douceur, sans dépendre du nombre d’images', () => {
    let velocity: Vec3 = [0, 0, 0]
    for (let i = 0; i < 18; i++) velocity = easeVelocity(velocity, [0, 0, -1], 1 / 180)
    expect(velocity[2]).toBeCloseTo(easeVelocity([0, 0, 0], [0, 0, -1], 0.1)[2], 9)
    expect(velocity[2]).toBeLessThan(0)
    expect(velocity[2]).toBeGreaterThan(-1)
    // Relâché : on ralentit puis on s'immobilise vraiment.
    expect(easeVelocity(velocity, [0, 0, 0], 2)).toEqual([0, 0, 0])
  })
})
