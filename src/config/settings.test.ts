import { describe, expect, it } from 'vitest'
import { GRAPHICS_PRESETS, QUALITY_LEVELS } from './graphics.ts'
import { DEFAULT_SETTINGS, parseSettings } from './settings.ts'

describe('réglages', () => {
  it('remplace seulement ce qui est absent ou invalide', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings({ quality: 'low', sensitivity: 'vite', autre: 1 })).toEqual({
      ...DEFAULT_SETTINGS,
      quality: 'low',
    })
  })

  it('ne retire rien quand la qualité monte', () => {
    const presets = QUALITY_LEVELS.map((level) => GRAPHICS_PRESETS[level])
    for (let i = 1; i < presets.length; i++) {
      for (const [key, value] of Object.entries(presets[i]!)) {
        // Le budget n'est pas un réglage : « Ultra » se permet 30 images par seconde.
        if (key === 'budget') continue
        const before = presets[i - 1]![key as keyof (typeof presets)[number]]
        expect(Number(value)).toBeGreaterThanOrEqual(Number(before))
      }
    }
  })
})
