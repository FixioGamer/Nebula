import { describe, expect, it } from 'vitest'
import {
  budgetMet,
  DEFAULT_QUALITY,
  GRAPHICS_PRESETS,
  QUALITY_LEVELS,
  toQualityLevel,
} from './graphics.ts'

describe('qualité graphique', () => {
  it('accepte les niveaux connus', () => {
    for (const level of QUALITY_LEVELS) expect(toQualityLevel(level)).toBe(level)
  })

  it('remplace une valeur inconnue par le niveau par défaut', () => {
    for (const value of ['x', 42, null, undefined]) {
      expect(toQualityLevel(value)).toBe(DEFAULT_QUALITY)
    }
  })

  it('définit un réglage pour chaque niveau', () => {
    expect(Object.keys(GRAPHICS_PRESETS)).toEqual([...QUALITY_LEVELS])
  })

  it('dit si une mesure tient dans le budget', () => {
    const { budget } = GRAPHICS_PRESETS.high
    expect(budgetMet(budget, 60, 10)).toBe(true)
    expect(budgetMet(budget, 57, null)).toBe(true)
    expect(budgetMet(budget, 60, 20)).toBe(false)
    expect(budgetMet(budget, 40, null)).toBe(false)
    expect(budgetMet(GRAPHICS_PRESETS.ultra.budget, 30, 25)).toBe(true)
  })
})
