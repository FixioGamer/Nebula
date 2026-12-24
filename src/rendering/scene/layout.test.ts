import { describe, expect, it } from 'vitest'
import { ringPositions } from './layout.ts'

describe('ringPositions', () => {
  it('place tous les points à plat, à la distance demandée', () => {
    const positions = ringPositions(3, 12)

    expect(positions).toHaveLength(39)
    for (let i = 0; i <= 12; i++) {
      expect(positions[i * 3 + 1]).toBe(0)
      expect(Math.hypot(positions[i * 3]!, positions[i * 3 + 2]!)).toBeCloseTo(3, 5)
    }
    // Le cercle est fermé.
    expect([...positions.slice(36)]).toEqual([...positions.slice(0, 3)])
  })
})
