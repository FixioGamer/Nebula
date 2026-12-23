import { describe, expect, it } from 'vitest'
import {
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
})
