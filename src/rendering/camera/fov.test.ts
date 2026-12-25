import { describe, expect, it } from 'vitest'
import { verticalFov } from './fov.ts'

describe('champ de vision', () => {
  it('garde l’angle choisi sur un écran large', () => {
    expect(verticalFov(40, 16 / 9)).toBe(40)
    expect(verticalFov(40, 1)).toBe(40)
  })

  it('ouvre l’angle sur un écran en hauteur, sans excès', () => {
    const fov = verticalFov(40, 0.6)
    const horizontal = 2 * Math.atan(Math.tan((fov * Math.PI) / 360) * 0.6)
    expect((horizontal * 180) / Math.PI).toBeCloseTo(40, 6)
    expect(verticalFov(70, 0.3)).toBe(80)
    expect(verticalFov(40, 0)).toBe(40)
  })
})
