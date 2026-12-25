import { describe, expect, it } from 'vitest'
import { SENSITIVITY, toSensitivity } from './camera.ts'

describe('sensibilité de la caméra', () => {
  it('reste dans ses bornes et ignore les valeurs invalides', () => {
    expect(toSensitivity(1.3)).toBe(1.3)
    expect(toSensitivity(99)).toBe(SENSITIVITY.max)
    expect(toSensitivity(0)).toBe(SENSITIVITY.min)
    for (const bad of [undefined, 'vite', Number.NaN]) {
      expect(toSensitivity(bad)).toBe(1)
    }
  })
})
