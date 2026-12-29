import { Vector3 } from 'three'
import { it, expect } from 'vitest'
import { flyoverProfile, advanceFlyover, flyoverView, CLOUD_HEIGHT } from './flyover.ts'
import { flyStep } from './flight.ts'
import { zoomAltitude } from './zoom.ts'

it('place les géantes au-dessus de la couche et les quatre autres familles en dessous', () => {
  for (const family of ['rock', 'desert', 'ocean', 'ice', 'neptune', 'gas'] as const) {
    const profile = flyoverProfile(family)
    expect(profile.arrival).toBeGreaterThan(profile.minAltitude)
    expect(profile.minAltitude > CLOUD_HEIGHT).toBe(['gas', 'neptune'].includes(family))
    expect(profile.arrival > CLOUD_HEIGHT).toBe(profile.giant)
    expect(zoomAltitude(1, 0.00001, profile)).toBe(profile.minAltitude)
    const pos = new Vector3(0, 0, 1 + profile.arrival)
    const { basis } = flyoverView(pos)
    for (let i = 0; i < 50; i++)
      advanceFlyover(pos, basis, 0, [0, -1, 0], 0.1, true, profile)
    expect(pos.length()).toBeCloseTo(1 + profile.minAltitude, 12)
    const next = flyStep(pos.toArray(), [0, 0, -1], 0.1, true, profile)
    expect(Math.hypot(...next)).toBeCloseTo(pos.length(), 12)
  }
})

it('transporte le cap au-delà du pôle sans retourner la caméra ni dériver en hauteur', () => {
  const profile = flyoverProfile('rock')
  const pos = new Vector3(0, 1, 0.001).setLength(1 + profile.arrival)
  const { basis } = flyoverView(pos)
  for (let i = 0; i < 120; i++)
    advanceFlyover(pos, basis, 0, [0, 0, -1], 0.1, false, profile)
  expect(pos.z).toBeLessThan(0)
  expect(pos.length()).toBeCloseTo(1 + profile.arrival, 12)
  expect(
    new Vector3(0, 1, 0).applyQuaternion(basis).distanceTo(pos.clone().normalize()),
  ).toBeLessThan(1e-10)
  expect(new Vector3(0, 0, -1).applyQuaternion(basis).z).toBeLessThan(-0.99)
})

it('suit la direction horizontale choisie et conserve un repère aux pôles', () => {
  for (const pole of [-1, 1]) {
    const pos = new Vector3(0, pole * 1.01, 0)
    const { basis } = flyoverView(pos)
    advanceFlyover(pos, basis, Math.PI / 2, [0, 0, -1], 0.1, false, flyoverProfile('gas'))
    expect(pos.x).toBeLessThan(0)
    expect(pos.length()).toBeCloseTo(1.01, 12)
  }
})
