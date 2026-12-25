import { describe, expect, it } from 'vitest'
import { MIN_SCALE, nextScale } from './resolution.ts'

describe('résolution adaptative', () => {
  it('suit le temps de la carte graphique quand il est connu', () => {
    expect(nextScale(1, 20, 60)).toBeLessThan(1)
    expect(nextScale(0.7, 5, 20)).toBeGreaterThan(0.7)
    // Entre les deux seuils, rien ne bouge : pas d'oscillation.
    expect(nextScale(0.8, 11, 60)).toBe(0.8)
  })

  it('se rabat sur les images par seconde', () => {
    expect(nextScale(1, null, 30)).toBeLessThan(1)
    expect(nextScale(0.7, null, 60)).toBeGreaterThan(0.7)
    expect(nextScale(0.8, null, 54)).toBe(0.8)
  })

  it('reste entre ses bornes et se stabilise', () => {
    expect(nextScale(1, 1, 60)).toBe(1)
    expect(nextScale(MIN_SCALE, 500, 1)).toBe(MIN_SCALE)
    // Carte simulée : 24 ms à pleine résolution, coût proportionnel aux points.
    let scale = 1
    for (let i = 0; i < 20; i++) scale = nextScale(scale, 24 * scale * scale, 60)
    expect(24 * scale * scale).toBeGreaterThanOrEqual(9)
    expect(24 * scale * scale).toBeLessThanOrEqual(14)
  })
})
