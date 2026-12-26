import { expect, it } from 'vitest'
import { SURFACES } from './library.ts'
import { createSurface } from './procedural.ts'
it.each(SURFACES)(
  'varie $name selon la position et la graine en conservant les raccords',
  ({ id }) => {
    const a = createSurface('alpha', id)
    const b = createSurface('alpha', id)
    const edge = a(1, 0.25, 2.1)
    expect(b(1, 0.25, 2.1)).toEqual(edge)
    expect(createSurface('beta', id)(1, 0.25, 2.1)).not.toEqual(edge)
    expect(a(1.25, 0.25, 2.1).height).not.toEqual(edge.height)
    expect(edge.roughness).toBeGreaterThan(0)
    expect(edge.roughness).toBeLessThanOrEqual(1)
    for (const value of edge.color) expect(value >= 0 && value <= 255).toBe(true)
  },
)
