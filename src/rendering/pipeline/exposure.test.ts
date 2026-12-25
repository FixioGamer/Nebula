import { describe, expect, it } from 'vitest'
import {
  adaptStops,
  KEY_VALUE,
  MAX_STOPS,
  meterStops,
  MIN_STOPS,
  stopsToExposure,
} from './exposure.ts'

/** `lit` pixels gris d'une luminance donnée, le reste noir. */
function image(luminance: number, lit = 100, total = 100) {
  const pixels = new Float32Array(total * 4)
  for (let i = 0; i < lit; i++) pixels.set([luminance, luminance, luminance, 1], i * 4)
  return pixels
}

describe('mesure de la lumière', () => {
  it('ramène la luminance moyenne à la valeur visée', () => {
    for (const luminance of [0.09, 0.18, 0.5]) {
      const exposure = stopsToExposure(meterStops(image(luminance)))
      expect(luminance * exposure).toBeCloseTo(KEY_VALUE, 5)
    }
  })

  it('ignore le vide noir et les rares reflets très vifs', () => {
    expect(meterStops(image(0.18, 20))).toBeCloseTo(0, 5)
    const glint = image(0.18)
    glint.set([500, 500, 500, 1], 0)
    expect(meterStops(glint)).toBeCloseTo(0, 5)
  })

  it('ne brûle pas les zones claires d’une scène surtout sombre', () => {
    const pixels = image(0.02)
    for (let i = 0; i < 10; i++) pixels.set([1.4, 1.4, 1.4, 1], i * 4)
    expect(meterStops(pixels)).toBeCloseTo(0, 5)
  })

  it('reste dans ses bornes', () => {
    expect(meterStops(image(100))).toBe(MIN_STOPS)
    expect(meterStops(image(0.003))).toBe(MAX_STOPS)
    expect(meterStops(image(0, 0))).toBe(MAX_STOPS)
  })
})

describe('adaptation', () => {
  it('avance vers la cible sans la dépasser, plus vite vers la lumière', () => {
    const darker = adaptStops(0, -1, 0.5)
    const brighter = adaptStops(0, 1, 0.5)
    expect(darker).toBeLessThan(0)
    expect(darker).toBeGreaterThan(-1)
    expect(-darker).toBeGreaterThan(brighter)
    expect(adaptStops(0, 1, 100)).toBeCloseTo(1, 5)
  })

  it('ne dépend pas du nombre d’images', () => {
    let many = 0
    for (let i = 0; i < 60; i++) many = adaptStops(many, 2, 1 / 60)
    expect(many).toBeCloseTo(adaptStops(0, 2, 1), 6)
  })
})
