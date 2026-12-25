import { describe, expect, it } from 'vitest'
import { orbitFromKey, zoomFromKey, type Orbit } from './orbit.ts'

const start: Orbit = { radius: 10, phi: 1, theta: 0 }

function repeat(key: string, times: number) {
  let orbit = start
  for (let i = 0; i < times; i++) orbit = orbitFromKey(orbit, key)!
  return orbit
}

describe('caméra au clavier', () => {
  it('tourne avec les flèches et zoome avec plus et moins', () => {
    expect(orbitFromKey(start, 'ArrowRight')!.theta).toBeGreaterThan(0)
    expect(orbitFromKey(start, 'ArrowUp')!.phi).toBeLessThan(1)
    expect(zoomFromKey('+')).toBeLessThan(1)
    expect(zoomFromKey('-')).toBeGreaterThan(1)
  })

  it('ne passe pas les pôles', () => {
    expect(repeat('ArrowUp', 100).phi).toBeGreaterThan(0)
    expect(repeat('ArrowDown', 100).phi).toBeLessThan(Math.PI)
  })

  it('ignore les autres touches', () => {
    expect(orbitFromKey(start, 'a')).toBeNull()
    expect(zoomFromKey('a')).toBeNull()
  })
})
