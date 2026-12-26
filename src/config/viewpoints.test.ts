import { describe, expect, it } from 'vitest'
import { VIEWPOINTS, viewpointPosition } from './viewpoints.ts'

describe('vues fixes du banc', () => {
  it('place la caméra à la distance voulue, côté Soleil ou à l’opposé', () => {
    const front = viewpointPosition([0, 0, 2], { azimuth: 0, distance: 3 })
    const back = viewpointPosition([0, 0, 2], { azimuth: 180, distance: 3 })
    expect(front[2]).toBeCloseTo(3)
    expect(back[2]).toBeCloseTo(-3)
    for (const view of VIEWPOINTS) {
      const position = viewpointPosition([-0.75, 0.25, 0.6], view)
      expect(Math.hypot(...position)).toBeCloseTo(view.distance)
    }
  })
})
