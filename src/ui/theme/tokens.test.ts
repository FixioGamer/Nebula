import { describe, expect, it } from 'vitest'
import css from './tokens.css?raw'

function luminance(token: string) {
  const hex = new RegExp(`--color-${token}: #([0-9a-f]{6})`).exec(css)?.[1]
  if (!hex) throw new Error(`Couleur absente : ${token}`)
  const [r = 0, g = 0, b = 0] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const [high = 0, low = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (high + 0.05) / (low + 0.05)
}

describe('lisibilité des couleurs (WCAG AA)', () => {
  it.each(['starlight', 'haze', 'hydrogen', 'oxygen', 'sulfur'])(
    '%s reste lisible sur les fonds',
    (color) => {
      expect(contrast(color, 'night')).toBeGreaterThanOrEqual(4.5)
      expect(contrast(color, 'panel')).toBeGreaterThanOrEqual(4.5)
    },
  )
})
